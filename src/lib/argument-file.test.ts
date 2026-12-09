import {mkdirSync, mkdtempSync, readdirSync, writeFileSync} from 'node:fs';
import {rm} from 'node:fs/promises';
import {resolve, sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import {afterAll, describe, expect, it} from 'vitest';
import {COMMAND_LINE_BUDGET, commandLineLength, fitsCommandLine, readArgumentFile, writeArgumentFile} from './argument-file.ts';

const projectRoot = resolve(fileURLToPath(new URL('../..', import.meta.url)));
const fixtures = resolve(projectRoot, 'temp/argument-file-fixtures');
mkdirSync(fixtures, {recursive: true});
const directory = mkdtempSync(resolve(fixtures, 'case-'));

afterAll(async () => {
    if (!directory.startsWith(`${fixtures}${sep}`)) throw new Error('Unexpected argument file fixture path');
    await rm(directory, {recursive: true, force: true, maxRetries: 5, retryDelay: 100});
});

describe('command line budget', () => {
    it('counts quotes and a separator for every argument', () => {
        expect(commandLineLength([])).toBe(0);
        expect(commandLineLength(['node', '--files=a,b'])).toBe(4 + 3 + 11 + 3);
    });

    it('stays below the 32,767-unit Windows limit', () => {
        expect(COMMAND_LINE_BUDGET).toBeLessThan(32_767);
        const exact = ['x'.repeat(COMMAND_LINE_BUDGET - 3)];
        expect(fitsCommandLine(exact)).toBe(true);
        expect(fitsCommandLine([...exact, ''])).toBe(false);
        expect(fitsCommandLine(['abc'], 5)).toBe(false);
    });
});

describe('argument files', () => {
    it('round-trips a module and arguments that no command line could hold', () => {
        const files = Array.from({length: 2_000}, (_, index) => `src/generators/area/module-${index}/generator.ts`);
        const argv = ['C:/project/script.mjs', `--files=${files.join(',')}`, 'ünïcode, "quoted" arg'];
        expect(fitsCommandLine(argv)).toBe(false);
        const nested = resolve(directory, 'nested/args');
        const first = writeArgumentFile(nested, argv);
        const second = writeArgumentFile(nested, argv);
        expect(first).not.toBe(second);
        expect(readdirSync(nested)).toHaveLength(2);
        expect(readArgumentFile(first)).toEqual(argv);
    });

    it('requires a module path when writing', () => {
        expect(() => writeArgumentFile(directory, [])).toThrow('needs a module path');
    });

    it.each([
        ['an object', {module: 'a.mjs', args: []}],
        ['an empty array', []],
        ['a non-string argument', ['a.mjs', 1]],
        ['an empty module path', ['', '--flag']],
    ])('rejects %s', (_, content) => {
        const path = resolve(directory, `invalid-${Math.random().toString(36).slice(2)}.json`);
        writeFileSync(path, JSON.stringify(content));
        expect(() => readArgumentFile(path)).toThrow('Invalid argument file');
    });
});
