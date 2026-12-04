import {spawnSync} from 'node:child_process';
import {mkdirSync, mkdtempSync, writeFileSync} from 'node:fs';
import {rm} from 'node:fs/promises';
import {resolve, sep} from 'node:path';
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
        // Exercise the real CLI router, while keeping nested validation commands out of this test.
        writeFileSync(preload, `
            import childProcess from 'node:child_process';
            import {syncBuiltinESMExports} from 'node:module';
            childProcess.spawnSync = (command, args) => {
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
