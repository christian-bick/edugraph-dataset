import {execFileSync, spawnSync} from 'node:child_process';
import {existsSync, globSync, readFileSync} from 'node:fs';
import {dirname, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {getCliOption, parseCliArgs} from '../lib/cli.ts';
import {FULL_TEST_SUITE_FILES, generatorOutputContractChanged, planDevelopmentValidation, testPathReferences,
    type DevelopmentCheck} from '../lib/development-plan.ts';
import {listSpecModules, listUnionSpecs} from '../lib/spec-catalog.ts';

const PROJECT_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const args = parseCliArgs(process.argv.slice(2), {
    command: 'npm run check:affected --',
    values: ['files', 'base'],
    flags: ['full', 'plan-only', 'rebuild-graph']
});

function gitLines(gitArgs: string[]): string[] {
    try {
        return execFileSync('git', gitArgs, {cwd: PROJECT_ROOT, encoding: 'utf-8'})
            .split(/\r?\n/)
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
        ? gitLines(['diff', '--name-only', '--diff-filter=ACMRD', `${base}...HEAD`])
        : [];
    const working = gitLines(['diff', '--name-only', '--diff-filter=ACMRD', 'HEAD']);
    const untracked = gitLines(['ls-files', '--others', '--exclude-standard']);
    return [...committed, ...working, ...untracked];
}

/** Unknown or changed output contracts require structural validation. */
function changedGeneratorOutputTypes(files: readonly string[]): string[] {
    const base = getCliOption(args, 'base');
    let baseline = 'HEAD';
    if (base) {
        try {
            baseline = execFileSync('git', ['merge-base', base, 'HEAD'], {
                cwd: PROJECT_ROOT, encoding: 'utf-8'
            }).trim();
        } catch {
            return files.filter(file => /^src\/generators\/.*\/generator\.ts$/.test(file));
        }
    }
    return files.filter(file => {
        if (!/^src\/generators\/.*\/generator\.ts$/.test(file)) return false;
        const path = resolve(PROJECT_ROOT, file);
        if (!existsSync(path)) return true;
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

const runNode = (modulePath: string, moduleArgs: string[] = []): boolean =>
    run(process.execPath, [resolve(PROJECT_ROOT, modulePath), ...moduleArgs]);

const runScript = (scriptArgs: string[]): boolean =>
    runNode('node_modules/vite-node/dist/cli.mjs', [
        '-c', resolve(PROJECT_ROOT, 'vite.node.config.js'), ...scriptArgs
    ]);

function runCheck(check: DevelopmentCheck, sourceFiles: string[], generatorCoverageFiles: string[], testFiles: string[]): boolean {
    switch (check) {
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
            return (!allTests && relatedInputs.length === 0) || runNode('node_modules/vitest/vitest.mjs', [
                ...(allTests ? ['run'] : ['related', '--run']), '--pool=threads', '--update=none',
                ...(generatorCoverageFiles.length > 0
                    ? ['--coverage', '--coverage.reporter=json-summary']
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
    const plan = planDevelopmentValidation(
        files,
        listSpecModules(resolve(PROJECT_ROOT, 'src', 'spec')),
        await listUnionSpecs(),
        files.filter(file => !existsSync(resolve(PROJECT_ROOT, file))),
        changedGeneratorOutputTypes(files),
        testPathReferences(globSync('src/**/*.test.{ts,tsx}', {cwd: PROJECT_ROOT}).map(file => ({
            file, source: readFileSync(resolve(PROJECT_ROOT, file), 'utf8')
        })))
    );
    console.log(JSON.stringify(plan, null, 2));
    if (args.flag('plan-only') || plan.changed_files.length === 0) return;

    let passed = true;
    const generatorCoverageFiles = plan.changed_files.filter(file =>
        /^src\/generators\/(?:[^/]+\/)?[^/]+\/generator\.ts$/.test(file)
        && existsSync(resolve(PROJECT_ROOT, file)));
    for (const check of plan.checks) {
        console.log(`\n--- Affected check: ${check} ---`);
        if (!runCheck(check, plan.changed_files, generatorCoverageFiles, plan.test_files)) passed = false;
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
