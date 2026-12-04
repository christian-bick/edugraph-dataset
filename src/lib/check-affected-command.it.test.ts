import {execFileSync, spawnSync} from 'node:child_process';
import {copyFileSync, mkdirSync, mkdtempSync, unlinkSync, writeFileSync} from 'node:fs';
import {rm} from 'node:fs/promises';
import {dirname, relative, resolve, sep} from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {expect, it} from 'vitest';

const projectRoot = resolve(fileURLToPath(new URL('../..', import.meta.url)));
const legacyAudit = 'src/scripts/audit-label-dependencies.ts';
const auditCli = 'src/scripts/audit-label-dependencies-cli.ts';
const generator = 'src/generators/counting/counting-basic/generator.ts';
const domain = 'src/generators/arithmetic/arithmetic-patterns/domain.ts';
const auditTest = 'src/lib/audit-label-dependencies-command.it.test.ts';
const marker = 'Affected subprocess: ';

const golden = 'src/lib/fixtures/dataset-manifest.graph.json';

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
        const preload = resolve(directory, 'capture-subprocesses.mjs');
        // These cases inspect subprocess routing. The Git fixture below exercises real ESLint.
        writeFileSync(preload, `
            import childProcess from 'node:child_process';
            import {syncBuiltinESMExports} from 'node:module';
            import {ESLint} from 'eslint';
            ESLint.prototype.lintFiles = async () => [];
            const spawn = childProcess.spawnSync;
            childProcess.spawnSync = (command, args, options) => {
                if (command !== process.execPath) return spawn(command, args, options);
                console.log(${JSON.stringify(marker)} + JSON.stringify([command, ...args]));
                return {status: 0};
            };
            syncBuiltinESMExports();
        `);
        const result = spawnSync(process.execPath, [
            '--import', pathToFileURL(preload).href,
            resolve(projectRoot, 'node_modules/vite-node/dist/cli.mjs'), '-c', 'vite.node.config.js',
            'src/scripts/check-affected.ts', `--files=${files.join(',')}`,
        ], {cwd: projectRoot, encoding: 'utf8', timeout: 30_000});
        expect(result.error).toBeUndefined();
        expect(result.status, result.stdout + result.stderr).toBe(0);
        const invocations = result.stdout.split(/\r?\n/).filter(line => line.startsWith(marker))
            .map(line => JSON.parse(line.slice(marker.length)) as string[]);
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
            for (const file of [...files, ...plannedTests]) expect(args).toContain(resolve(projectRoot, file));
            for (const test of plannedTests) expect(args.filter(arg => arg === resolve(projectRoot, test))).toHaveLength(1);
        } else {
            expect(args).toEqual(['run', '--pool=threads', '--update=none',
                ...(coverage ? ['--coverage', '--coverage.reporter=json-summary',
                    `--coverage.include=${coverageFile.slice('src/'.length)}`] : [])]);
        }
    } finally {
        if (!directory.startsWith(`${fixtures}${sep}`)) throw new Error('Unexpected affected fixture path');
        await rm(directory, {recursive: true, force: true, maxRetries: 5, retryDelay: 100});
    }
}, 35_000);

it('checks untracked importers and unchanged consumers when module resolution changes', async () => {
    const fixtures = resolve(projectRoot, 'temp/affected-command-fixtures');
    mkdirSync(fixtures, {recursive: true});
    const root = mkdtempSync(resolve(fixtures, 'script-imports-'));
    const git = (...args: string[]) => execFileSync('git', args, {cwd: root, stdio: 'pipe'});
    const check = () => spawnSync(process.execPath, [
        resolve(projectRoot, 'node_modules/vite-node/dist/cli.mjs'), '-c', resolve(projectRoot, 'vite.node.config.js'),
        'src/scripts/check-affected.ts'
    ], {cwd: root, encoding: 'utf8', timeout: 30_000});
    try {
        for (const dir of ['src/scripts', 'src/spec', 'src/lib/eslint', 'scripts', 'nested']) mkdirSync(resolve(root, dir), {recursive: true});
        copyFileSync(resolve(projectRoot, 'src/scripts/check-affected.ts'), resolve(root, 'src/scripts/check-affected.ts'));
        for (const name of ['cli', 'development-plan', 'eslint/no-script-imports', 'lint', 'spec-catalog']) {
            const path = resolve(root, `src/lib/${name}.ts`);
            const source = relative(dirname(path), resolve(projectRoot, `src/lib/${name}.ts`)).split(sep).join('/');
            writeFileSync(path, `export * from ${JSON.stringify(source)};\n`);
        }
        const configUrl = pathToFileURL(resolve(projectRoot, 'eslint.config.mjs')).href;
        writeFileSync(resolve(root, 'eslint.config.mjs'), `import config from ${JSON.stringify(configUrl)};
            export default [...config, {settings: {'edugraph/repositoryRoot': import.meta.dirname}}];\n`);
        // A nested config must not disable the repository gate for its own directory.
        writeFileSync(resolve(root, 'nested/eslint.config.mjs'), 'export default [];\n');
        writeFileSync(resolve(root, '.gitignore'), 'node_modules/\ntemp/\n');
        writeFileSync(resolve(root, 'package.json'), '{"type":"module"}');
        writeFileSync(resolve(root, 'tsconfig.json'), JSON.stringify({compilerOptions: {
            paths: {fallback: ['./safe.mjs', './scripts/known.mjs']}
        }}));
        writeFileSync(resolve(root, 'safe.mjs'), 'export {};\n');
        writeFileSync(resolve(root, 'existing.mjs'), "import './scripts/future.mjs';\nimport 'fallback';\n");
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
        expect(changed.stderr).toContain('nested/new importer.mjs:1:8 Imports script scripts/known.mjs');
        expect(changed.stderr).toContain('[edugraph/no-script-imports]');
        expect(changed.stderr).not.toContain('existing.mjs:');
        const standalone = spawnSync(process.execPath, [resolve(projectRoot, 'src/scripts/lint.ts'),
            '--files=nested/new importer.mjs'], {cwd: root, encoding: 'utf8'});
        expect(standalone.status, standalone.stdout + standalone.stderr).toBe(1);
        const diagnostic = changed.stderr.split(/\r?\n/).find(line => line.includes('new importer.mjs:1:8'));
        expect(standalone.stderr.trim()).toBe(diagnostic);

        unlinkSync(untracked);
        writeFileSync(resolve(root, 'scripts/future.mjs'), 'export {};\n');
        const added = check();
        expect(added.error).toBeUndefined();
        expect(added.status, added.stdout + added.stderr).toBe(1);
        expect(added.stdout).toContain('"lint_files": "all"');
        expect(added.stderr).toContain('existing.mjs:1:8 Imports script scripts/future.mjs');
        expect(added.stderr).not.toContain('existing.mjs:2:');

        unlinkSync(resolve(root, 'scripts/future.mjs'));
        unlinkSync(resolve(root, 'safe.mjs'));
        const removed = check();
        expect(removed.error).toBeUndefined();
        expect(removed.status, removed.stdout + removed.stderr).toBe(1);
        expect(removed.stderr).toContain('existing.mjs:2:8 Imports script scripts/known.mjs');
    } finally {
        if (!root.startsWith(`${fixtures}${sep}`)) throw new Error('Unexpected affected fixture path');
        await rm(root, {recursive: true, force: true, maxRetries: 5, retryDelay: 100});
    }
}, 65_000);
