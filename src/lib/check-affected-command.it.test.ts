import {execFileSync, spawnSync} from 'node:child_process';
import {appendFileSync, copyFileSync, cpSync, existsSync, mkdirSync, mkdtempSync, unlinkSync, writeFileSync} from 'node:fs';
import {rm} from 'node:fs/promises';
import {dirname, relative, resolve, sep} from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {expect, it} from 'vitest';
import {fitsCommandLine, writeArgumentFile} from './argument-file.ts';

const projectRoot = resolve(fileURLToPath(new URL('../..', import.meta.url)));
const legacyAudit = 'src/scripts/audit-label-dependencies.ts';
const auditCli = 'src/scripts/audit-label-dependencies-cli.ts';
const generator = 'src/generators/counting/counting-basic/generator.ts';
const domain = 'src/generators/arithmetic/arithmetic-patterns/domain.ts';
const auditTest = 'src/lib/audit-label-dependencies-command.it.test.ts';
const marker = 'Affected subprocess: ';

const golden = 'src/lib/fixtures/dataset-manifest.graph.json';
const argumentFileMarker = 'Affected argument file: ';
const launcher = resolve(projectRoot, 'src/scripts/run-argument-file.ts');

/** Run check-affected with every Node subprocess captured instead of executed; argument files are expanded. */
function checkAffected(directory: string, args: string[], viaArgumentFile = false) {
    const preload = resolve(directory, 'capture-subprocesses.mjs');
    // These cases inspect subprocess routing. The Git fixture below exercises real Biome.
    writeFileSync(preload, `
        import childProcess from 'node:child_process';
        import {existsSync, readFileSync} from 'node:fs';
        import {syncBuiltinESMExports} from 'node:module';
        import {basename} from 'node:path';
        const spawn = childProcess.spawnSync;
        childProcess.spawnSync = (command, rawArgs, options) => {
            if (command !== process.execPath) return spawn(command, rawArgs, options);
            let args = rawArgs;
            if (rawArgs[0] === ${JSON.stringify(launcher)}) {
                args = JSON.parse(readFileSync(rawArgs[1], 'utf8'));
                console.log(${JSON.stringify(argumentFileMarker)} + JSON.stringify({file: rawArgs[1], module: args[0]}));
            }
            console.log(${JSON.stringify(marker)} + JSON.stringify([command, ...args]));
            if (basename(args[0]) === 'biome') return {
                status: 0, stdout: JSON.stringify({summary: {unchanged: args.filter(arg => arg.startsWith('./')).length,
                    skipped: 0}, diagnostics: []}), stderr: ''
            };
            return {status: 0};
        };
        syncBuiltinESMExports();
    `);
    const argv = [resolve(projectRoot, 'node_modules/vite-node/dist/cli.mjs'), '-c', 'vite.node.config.js',
        'src/scripts/check-affected.ts', ...args];
    return spawnSync(process.execPath, [
        '--import', pathToFileURL(preload).href,
        ...(viaArgumentFile ? [launcher, writeArgumentFile(directory, argv)] : argv),
    ], {cwd: projectRoot, encoding: 'utf8', timeout: 60_000, maxBuffer: 64 * 1024 * 1024});
}

const subprocesses = (stdout: string): string[][] => stdout.split(/\r?\n/).filter(line => line.startsWith(marker))
    .map(line => JSON.parse(line.slice(marker.length)) as string[]);

it.each([
    {files: [legacyAudit], mode: 'related', coverage: false, tests: [auditTest]},
    {files: [auditCli, 'src/lib/cli.ts'], mode: 'related', coverage: false, tests: [auditTest]},
    {files: [legacyAudit, auditCli, generator], mode: 'related', coverage: true, tests: [auditTest]},
    {files: [domain], mode: 'related', coverage: true, tests: []},
    {files: [auditCli, generator, 'vite.config.js'], mode: 'run', coverage: true, tests: []},
    // A dependency bump can reach any test, so it runs the whole suite like the test configuration.
    {files: ['package-lock.json'], mode: 'run', coverage: false, tests: []},
    // Tests that only name a file by path: a spawned script and a snapshot fixture.
    {files: ['src/scripts/check-affected.ts'], mode: 'related', coverage: false,
        tests: ['src/lib/check-affected-command.it.test.ts']},
    {files: [golden], mode: 'related', coverage: false, tests: ['src/lib/dataset-manifest.test.ts']},
])('executes the planned test selection for $files', async ({files, mode, coverage, tests: plannedTests}) => {
    const fixtures = resolve(projectRoot, 'temp/affected-command-fixtures');
    mkdirSync(fixtures, {recursive: true});
    const directory = mkdtempSync(resolve(fixtures, 'route-'));
    try {
        const result = checkAffected(directory, [`--files=${files.join(',')}`]);
        expect(result.error).toBeUndefined();
        expect(result.status, result.stdout + result.stderr).toBe(0);
        const invocations = subprocesses(result.stdout);
        const tests = invocations.filter(args => args[1] === resolve(projectRoot, 'node_modules/vitest/vitest.mjs'));
        expect(tests).toHaveLength(1);
        const [command, module, ...args] = tests[0];
        expect(command).toBe(process.execPath);
        expect(module).toBe(resolve(projectRoot, 'node_modules/vitest/vitest.mjs'));
        expect(args[0]).toBe(mode);
        expect(args).toContain('--pool=threads');
        expect(args).toContain('--update=none');
        expect(args.includes('--coverage')).toBe(coverage);
        expect(args.includes('--coverage.reporter=json-summary')).toBe(coverage);
        const coverageFile = files.includes(domain) ? domain : generator;
        if (coverage) {
            const check = invocations.find(args => args.includes('src/scripts/check-generator-coverage.ts'));
            expect(check).toContain(`--files=${coverageFile}`);
            expect(args).toContain(`--coverage.include=${coverageFile.slice('src/'.length)}`);
        }
        if (mode === 'related') {
            expect(args).toContain('--run');
            expect(args.some(arg => arg.startsWith('--maxWorkers'))).toBe(false);
            for (const file of [...files, ...plannedTests]) expect(args).toContain(resolve(projectRoot, file));
            for (const test of plannedTests) expect(args.filter(arg => arg === resolve(projectRoot, test))).toHaveLength(1);
        } else {
            expect(args).toEqual(['run', '--maxWorkers=50%', '--pool=threads', '--update=none',
                ...(coverage ? ['--coverage', '--coverage.reporter=json-summary',
                    `--coverage.include=${coverageFile.slice('src/'.length)}`] : [])]);
        }
    } finally {
        if (!directory.startsWith(`${fixtures}${sep}`)) throw new Error('Unexpected affected fixture path');
        await rm(directory, {recursive: true, force: true, maxRetries: 5, retryDelay: 100});
    }
}, 35_000);

it('passes changed path lists past the Windows command-line limit through argument files', async () => {
    const fixtures = resolve(projectRoot, 'temp/affected-command-fixtures');
    mkdirSync(fixtures, {recursive: true});
    const directory = mkdtempSync(resolve(fixtures, 'long-'));
    try {
        // Every view implementation: the related-test and implementation-contract lists exceed 32 KB.
        const files = execFileSync('git', ['ls-files', '-z', 'src/visuals/views/*/view.tsx'], {cwd: projectRoot, encoding: 'utf8'})
            .split('\0').filter(Boolean);
        expect(fitsCommandLine([`--files=${files.join(',')}`])).toBe(false);
        const result = checkAffected(directory, [`--files=${files.join(',')}`], true);
        expect(result.error).toBeUndefined();
        expect(result.status, result.stdout.slice(-2_000) + result.stderr).toBe(0);
        const invocations = subprocesses(result.stdout);
        const contracts = invocations.find(args => args.includes('src/scripts/validate-implementation-contracts.ts'));
        expect(contracts).toContain(`--files=${files.join(',')}`);
        const tests = invocations.find(args => args[1] === resolve(projectRoot, 'node_modules/vitest/vitest.mjs'));
        for (const file of files) expect(tests).toContain(resolve(projectRoot, file));

        const argumentFiles = result.stdout.split(/\r?\n/).filter(line => line.startsWith(argumentFileMarker))
            .map(line => JSON.parse(line.slice(argumentFileMarker.length)) as {file: string; module: string});
        expect(argumentFiles.map(entry => entry.module)).toEqual(expect.arrayContaining([
            resolve(projectRoot, 'node_modules/vite-node/dist/cli.mjs'),
            resolve(projectRoot, 'node_modules/vitest/vitest.mjs'),
        ]));
        // Short commands stay on the command line, and every argument file is removed after its step.
        expect(argumentFiles.length).toBeLessThan(invocations.length);
        for (const {file} of argumentFiles) {
            expect(file.startsWith(resolve(projectRoot, 'temp/check-affected') + sep)).toBe(true);
            expect(existsSync(file)).toBe(false);
        }
    } finally {
        if (!directory.startsWith(`${fixtures}${sep}`)) throw new Error('Unexpected affected fixture path');
        await rm(directory, {recursive: true, force: true, maxRetries: 5, retryDelay: 100});
    }
}, 65_000);

it('lints untracked importers and includes unchanged files after a lint configuration change', async () => {
    const fixtures = resolve(projectRoot, 'temp/affected-command-fixtures');
    mkdirSync(fixtures, {recursive: true});
    const root = mkdtempSync(resolve(fixtures, 'script-imports-'));
    const git = (...args: string[]) => execFileSync('git', args, {cwd: root, stdio: 'pipe'});
    const check = () => spawnSync(process.execPath, [
        resolve(projectRoot, 'node_modules/vite-node/dist/cli.mjs'), '-c', resolve(projectRoot, 'vite.node.config.js'),
        'src/scripts/check-affected.ts'
    ], {cwd: root, encoding: 'utf8', timeout: 30_000});
    try {
        for (const dir of ['src/scripts', 'src/spec', 'src/lib', 'scripts', 'nested']) mkdirSync(resolve(root, dir), {recursive: true});
        copyFileSync(resolve(projectRoot, 'src/scripts/check-affected.ts'), resolve(root, 'src/scripts/check-affected.ts'));
        for (const name of ['argument-file', 'cli', 'development-plan', 'lint', 'spec-catalog']) {
            const path = resolve(root, `src/lib/${name}.ts`);
            const source = relative(dirname(path), resolve(projectRoot, `src/lib/${name}.ts`)).split(sep).join('/');
            writeFileSync(path, `export * from ${JSON.stringify(source)};\n`);
        }
        copyFileSync(resolve(projectRoot, 'biome.json'), resolve(root, 'biome.json'));
        cpSync(resolve(projectRoot, 'lint'), resolve(root, 'lint'), {recursive: true});
        writeFileSync(resolve(root, '.gitignore'), 'node_modules/\ntemp/\n');
        writeFileSync(resolve(root, 'package.json'), '{"type":"module"}');
        writeFileSync(resolve(root, 'existing.mjs'), "import './scripts/known.mjs';\n");
        writeFileSync(resolve(root, 'scripts/known.mjs'), 'export {};\n');
        git('init', '--quiet');
        git('add', '.');
        git('-c', 'user.name=Fixture', '-c', 'user.email=fixture@example.invalid', '-c', 'commit.gpgsign=false',
            'commit', '--quiet', '-m', 'Fixture baseline');

        const untracked = resolve(root, 'nested/new importer.mjs');
        writeFileSync(untracked, "import '../scripts/known.mjs';\n");
        const changed = check();
        expect(changed.error).toBeUndefined();
        expect(changed.status, changed.stdout + changed.stderr).toBe(1);
        expect(changed.stderr).toContain('nested/new importer.mjs:1:8 [plugin] Imports script scripts/known.mjs');
        expect(changed.stderr).not.toContain('existing.mjs:');
        const standalone = spawnSync(process.execPath, [resolve(projectRoot, 'src/scripts/lint.ts'),
            '--files=nested/new importer.mjs'], {cwd: root, encoding: 'utf8'});
        expect(standalone.status, standalone.stdout + standalone.stderr).toBe(1);
        expect(standalone.stderr.trim()).toBe(changed.stderr.trim());

        unlinkSync(untracked);
        appendFileSync(resolve(root, 'lint/module-dependencies.config.js'), '\n');
        const full = check();
        expect(full.error).toBeUndefined();
        expect(full.status, full.stdout + full.stderr).toBe(1);
        expect(full.stdout).toContain('"lint_files": "all"');
        expect(full.stderr).toContain('existing.mjs:1:8 [plugin] Imports script scripts/known.mjs');
    } finally {
        if (!root.startsWith(`${fixtures}${sep}`)) throw new Error('Unexpected affected fixture path');
        await rm(root, {recursive: true, force: true, maxRetries: 5, retryDelay: 100});
    }
}, 65_000);
