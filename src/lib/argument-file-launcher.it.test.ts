import {spawnSync} from 'node:child_process';
import {mkdirSync, mkdtempSync, writeFileSync} from 'node:fs';
import {rm} from 'node:fs/promises';
import {resolve, sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import {afterAll, describe, expect, it} from 'vitest';
import {readArgumentFile, writeArgumentFile} from './argument-file.ts';

const projectRoot = resolve(fileURLToPath(new URL('../..', import.meta.url)));
const fixtures = resolve(projectRoot, 'temp/argument-file-fixtures');
mkdirSync(fixtures, {recursive: true});
const directory = mkdtempSync(resolve(fixtures, 'launcher-'));

afterAll(async () => {
    if (!directory.startsWith(`${fixtures}${sep}`)) throw new Error('Unexpected argument file fixture path');
    await rm(directory, {recursive: true, force: true, maxRetries: 5, retryDelay: 100});
});

describe('run-argument-file launcher', () => {
    const launcher = resolve(projectRoot, 'src/scripts/run-argument-file.ts');

    it('starts the module with the argument list and keeps its exit code', () => {
        const module = resolve(directory, 'echo-argv.mjs');
        writeFileSync(module, [
            "import {writeFileSync} from 'node:fs';",
            'writeFileSync(process.argv[2], JSON.stringify(process.argv.slice(1)));',
            'process.exitCode = 3;',
        ].join('\n'));
        const output = resolve(directory, 'echo-output.json');
        const long = `--files=${'src/visuals/views/area/module/view.tsx,'.repeat(1_500)}`;
        const argumentFile = writeArgumentFile(directory, [module, output, long]);
        const result = spawnSync(process.execPath, [launcher, argumentFile], {cwd: projectRoot, encoding: 'utf8'});
        expect(result.error).toBeUndefined();
        expect(result.status, result.stderr).toBe(3);
        expect(readArgumentFile(output)).toEqual([module, output, long]);
    });

    it('rejects a call without exactly one argument file', () => {
        const result = spawnSync(process.execPath, [launcher], {cwd: projectRoot, encoding: 'utf8'});
        expect(result.status).not.toBe(0);
        expect(result.stderr).toContain('Usage: node src/scripts/run-argument-file.ts');
    });
});
