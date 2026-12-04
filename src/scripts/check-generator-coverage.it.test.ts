import {spawnSync} from 'node:child_process';
import {mkdir, mkdtemp, rm, writeFile} from 'node:fs/promises';
import {join, resolve, sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import {expect, it} from 'vitest';

it('rejects a partial report at the full gate and accepts its covered file at the scoped gate', async () => {
    const root = fileURLToPath(new URL('../..', import.meta.url));
    const fixtures = join(root, 'temp', 'generator-coverage-fixtures');
    await mkdir(fixtures, {recursive: true});
    const directory = await mkdtemp(join(fixtures, 'report-'));
    try {
        const owner = join(directory, 'src/generators/owner');
        const reports = join(directory, 'coverage');
        await mkdir(owner, {recursive: true});
        await mkdir(reports);
        for (const file of ['generator.ts', 'domain.ts', 'domain.proof.test.ts']) {
            await writeFile(join(owner, file), 'export {};\n');
        }
        await writeFile(join(reports, 'coverage-summary.json'), JSON.stringify({
            [join(owner, 'generator.ts')]: {statements: {pct: 100}, branches: {pct: 100}},
        }));
        const run = (...args: string[]) => spawnSync(process.execPath, [
            resolve(root, 'src/scripts/check-generator-coverage.ts'), ...args,
        ], {cwd: directory, encoding: 'utf8'});
        const full = run();
        expect(full.status, full.stderr).toBe(1);
        expect(full.stdout).toContain('domain.ts');
        expect(full.stdout).toContain('MISSING');
        expect(full.stdout).not.toContain('domain.proof.test.ts');
        const scoped = run('--files=src/generators/owner/generator.ts');
        expect(scoped.status, scoped.stderr).toBe(0);
    } finally {
        if (!directory.startsWith(fixtures + sep)) throw new Error('Unexpected coverage fixture path');
        await rm(directory, {recursive: true, force: true, maxRetries: 5, retryDelay: 100});
    }
});
