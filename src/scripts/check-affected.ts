import {execFileSync, spawnSync} from 'node:child_process';
import {existsSync, globSync, readFileSync, rmSync} from 'node:fs';
import {dirname, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {fitsCommandLine, writeArgumentFile} from '../lib/argument-file.ts';
import {getCliOption, parseCliArgs} from '../lib/cli.ts';
import {FULL_TEST_SUITE_FILES, generatorOutputContractChanged, planDevelopmentValidation, testPathReferences,
    type DevelopmentCheck, type DevelopmentValidationPlan} from '../lib/development-plan.ts';
import {checkLint} from '../lib/lint.ts';
import {listSpecModules, listUnionSpecs} from '../lib/spec-catalog.ts';

const PROJECT_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const args = parseCliArgs(process.argv.slice(2), {
    command: 'npm run check:affected --',
    values: ['files', 'base'],
    flags: ['full', 'plan-only', 'rebuild-graph']
});

function gitPaths(gitArgs: string[]): string[] {
    try {
        return execFileSync('git', gitArgs, {cwd: PROJECT_ROOT, encoding: 'utf-8'})
            .split('\0')
            .filter(Boolean);
    } catch (error) {
        throw new Error(`Cannot resolve changed files with git ${gitArgs.join(' ')}: ${String(error)}`);
    }
}

function changedFiles(): string[] {
    const explicit = getCliOption(args, 'files');
    if (explicit) return explicit.split(',').map(file => file.trim()).filter(Boolean);
    const base = getCliOption(args, 'base');
    const committed = base
        ? gitPaths(['diff', '-z', '--name-only', '--no-renames', '--diff-filter=ACMRDT', `${base}...HEAD`])
        : [];
    const working = gitPaths(['diff', '-z', '--name-only', '--no-renames', '--diff-filter=ACMRDT', 'HEAD']);
    const untracked = gitPaths(['ls-files', '-z', '--others', '--exclude-standard']);
    return [...committed, ...working, ...untracked];
}

function comparisonRevision(): string | null {
    const base = getCliOption(args, 'base');
    if (!base) return 'HEAD';
    try {
        return execFileSync('git', ['merge-base', base, 'HEAD'], {cwd: PROJECT_ROOT, encoding: 'utf8'}).trim();
    } catch { return null; }
}

/** Unknown or changed output contracts require structural validation. */
function changedGeneratorOutputTypes(files: readonly string[], baseline: string | null): string[] {
    return files.filter(file => {
        if (!/^src\/generators\/.*\/generator\.ts$/.test(file)) return false;
        const path = resolve(PROJECT_ROOT, file);
        if (!baseline || !existsSync(path)) return true;
        const currentSource = readFileSync(path, 'utf-8');
        let previousSource: string;
        try {
            previousSource = execFileSync('git', ['show', `${baseline}:${file.replaceAll('\\', '/')}`], {
                cwd: PROJECT_ROOT, encoding: 'utf-8', stdio: ['ignore', 'pipe', 'ignore']
            });
        } catch {
            return true;
        }
        return generatorOutputContractChanged(previousSource, currentSource);
    });
}

function run(command: string, commandArgs: string[]): boolean {
    const result = spawnSync(command, commandArgs, {
        cwd: PROJECT_ROOT,
        stdio: 'inherit',
        shell: false
    });
    if (result.error) {
        console.error(result.error);
        return false;
    }
    return result.status === 0;
}

/** Steps receive changed path lists; a list past the Windows command-line limit goes through an argument file. */
function runNode(modulePath: string, moduleArgs: string[] = []): boolean {
    const argv = [resolve(PROJECT_ROOT, modulePath), ...moduleArgs];
    if (fitsCommandLine([process.execPath, ...argv])) return run(process.execPath, argv);
    const argumentFile = writeArgumentFile(resolve(PROJECT_ROOT, 'temp', 'check-affected'), argv);
    try {
        return run(process.execPath, [resolve(PROJECT_ROOT, 'src/scripts/run-argument-file.ts'), argumentFile]);
    } finally {
        rmSync(argumentFile, {force: true});
    }
}

const runScript = (scriptArgs: string[]): boolean =>
    runNode('node_modules/vite-node/dist/cli.mjs', [
        '-c', resolve(PROJECT_ROOT, 'vite.node.config.js'), ...scriptArgs
    ]);

function runCheck(check: DevelopmentCheck, plan: DevelopmentValidationPlan): boolean {
    const {changed_files: sourceFiles, test_files: testFiles} = plan;
    const generatorCoverageFiles = plan.reasons['generator-coverage'] ?? [];
    switch (check) {
        case 'lint':
            return checkLint(PROJECT_ROOT, plan.lint_files === 'all' ? undefined : plan.lint_files);
        case 'types':
            return runNode('node_modules/typescript/bin/tsc', ['--noEmit']);
        case 'related-tests': {
            // Test configuration and dependency changes affect every test; they are not source-graph dependencies.
            const allTests = sourceFiles.some(file => FULL_TEST_SUITE_FILES.includes(file));
            const existingSources = sourceFiles.filter(file => file.startsWith('src/') && existsSync(resolve(PROJECT_ROOT, file)));
            for (const file of testFiles) {
                if (!existsSync(resolve(PROJECT_ROOT, file))) {
                    console.error(`Required affected test is missing: ${file}`);
                    return false;
                }
            }
            // A test path in `related` inputs selects that test itself, alongside source dependents.
            const relatedInputs = [...new Set([...existingSources, ...testFiles])];
            // A gate checks snapshots and never writes them, so a deleted golden fails here.
            // The full suite at one worker per core oversubscribes the subprocess-spawning integration tests until they time out.
            return (!allTests && relatedInputs.length === 0) || runNode('node_modules/vitest/vitest.mjs', [
                ...(allTests ? ['run', '--maxWorkers=50%'] : ['related', '--run']), '--pool=threads', '--update=none',
                ...(generatorCoverageFiles.length > 0
                    ? ['--coverage', '--coverage.reporter=json-summary',
                        ...generatorCoverageFiles.map(file => `--coverage.include=${file.slice('src/'.length)}`)]
                    : []),
                ...(allTests ? [] : relatedInputs.map(file => resolve(PROJECT_ROOT, file)))
            ]);
        }
        case 'generator-view-specs':
            return runScript(['src/scripts/validate-generator-view-specs.ts']);
        case 'implementation-contracts':
            return runScript([
                'src/scripts/validate-implementation-contracts.ts', `--files=${sourceFiles.join(',')}`
            ]);
        case 'labels':
            return runScript(['src/scripts/check-labels.ts']);
        case 'docs':
            return runScript(['src/scripts/validate-docs.ts']);
        case 'generator-coverage':
            return runScript([
                'src/scripts/check-generator-coverage.ts',
                `--files=${generatorCoverageFiles.join(',')}`
            ]);
    }
}

async function main(): Promise<void> {
    if (args.flag('full')) {
        process.exitCode = runScript(['src/scripts/check-all.ts']) ? 0 : 1;
        return;
    }

    const files = changedFiles();
    const baseline = comparisonRevision();
    const plan = planDevelopmentValidation(
        files,
        listSpecModules(resolve(PROJECT_ROOT, 'src', 'spec')),
        await listUnionSpecs(),
        files.filter(file => !existsSync(resolve(PROJECT_ROOT, file))),
        changedGeneratorOutputTypes(files, baseline),
        testPathReferences(globSync('src/**/*.test.{ts,tsx}', {cwd: PROJECT_ROOT}).map(file => ({
            file, source: readFileSync(resolve(PROJECT_ROOT, file), 'utf8')
        })))
    );
    console.log(JSON.stringify(plan, null, 2));
    if (args.flag('plan-only') || plan.changed_files.length === 0) return;

    let passed = true;
    for (const check of plan.checks) {
        console.log(`\n--- Affected check: ${check} ---`);
        if (!runCheck(check, plan)) passed = false;
    }
    if (plan.specs.length > 0) {
        console.log(`\n--- Affected standard specs: ${plan.specs.join(', ')} ---`);
        if (!runScript([
            'src/scripts/validate-standards-spec.ts', `--spec=${plan.specs.join(',')}`, '--affected',
            ...(args.flag('rebuild-graph') ? ['--rebuild-graph'] : [])
        ])) passed = false;
    }
    if (!passed) process.exitCode = 1;
}

main().catch(error => {
    console.error(error);
    process.exitCode = 1;
});
