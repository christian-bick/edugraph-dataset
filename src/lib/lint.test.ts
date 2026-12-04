import {execFileSync} from 'node:child_process';
import {mkdirSync, mkdtempSync, rmSync, unlinkSync, writeFileSync} from 'node:fs';
import {dirname, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest';
import {checkLint, isLintSource, lintPathBatches} from './lint.ts';

const fixtures = fileURLToPath(new URL('../../temp/lint/runner/', import.meta.url));
let root: string;

function write(file: string, content = ''): void {
    const path = resolve(root, file);
    mkdirSync(dirname(path), {recursive: true});
    writeFileSync(path, content);
}

beforeEach(() => {
    mkdirSync(fixtures, {recursive: true});
    root = mkdtempSync(resolve(fixtures, 'repo-'));
    execFileSync('git', ['init', '-q'], {cwd: root});
    write('biome.json', JSON.stringify({vcs: {enabled: true, clientKind: 'git', useIgnoreFile: true},
        linter: {rules: {preset: 'none', suspicious: {noDebugger: 'error'}}}}));
});

afterEach(() => rmSync(root, {recursive: true, force: true}));

describe('repository Biome runner', () => {
    it('selects JS/TS sources across CommonJS, ESM, JSX and declarations', () => {
        expect(['a.d.ts', 'a.d.mts', 'a.tsx', 'a.jsx', 'a.cjs', 'a.mjs', 'a.cts', 'a.js'].every(isLintSource)).toBe(true);
        expect(['image.png', 'types.ts.txt', 'src/scripts/run.sh'].some(isLintSource)).toBe(false);
    });

    it('bounds path arguments and preserves quoted, multibyte and option-like file names', () => {
        expect(lintPathBatches([])).toEqual([]);
        const files = ['-tool.js', 'a b.js', 'ñ語.js', 'extra.ts'];
        const batches = lintPathBatches(files, 26);
        expect(batches).toEqual([['./-tool.js', './a b.js'], ['./ñ語.js', './extra.ts']]);
        const large = Array.from({length: 1000}, (_, n) => `src/fixtures/a long file name ${n}.ts`);
        const largeBatches = lintPathBatches(large);
        expect(largeBatches.length).toBeGreaterThan(1);
        expect(largeBatches.flat()).toEqual(large.map(file => './' + file));
        expect(largeBatches.every(batch => batch.reduce((n, arg) => n + Buffer.byteLength(arg) + 3, 0) <= 24_000)).toBe(true);
    });

    it('lints Git-tracked and unignored sources, and scopes with absolute or Windows paths', () => {
        write('.gitignore', 'out/\ntemp/\nnode_modules/\n');
        const bad = 'debugger;';
        for (const file of ['out/bundle.js', 'out/tracked.js', 'src/temp/copy.ts', 'node_modules/pkg/index.js',
            'vite.config.js', 'src/scripts/peer.cts', 'src/use.test.tsx', 'src/deleted.jsx']) write(file, bad);
        execFileSync('git', ['add', '-f', '--', 'out/tracked.js', 'src/deleted.jsx'], {cwd: root});
        unlinkSync(resolve(root, 'src/deleted.jsx'));
        const diagnostics = (files?: string[]) => {
            const output = {log: vi.fn(), error: vi.fn()};
            expect(checkLint(root, files, output)).toBe(false);
            return output.error.mock.calls.map(([message]) => String(message).split(':1:1 ')[0]).sort();
        };
        expect(diagnostics()).toEqual(['out/tracked.js', 'src/scripts/peer.cts', 'src/use.test.tsx', 'vite.config.js']);
        const path = process.platform === 'win32' ? './src\\scripts\\PEER.cts' : './src\\scripts\\peer.cts';
        expect(diagnostics([path, resolve(root, 'src/use.test.tsx')])).toEqual(['src/scripts/peer.cts', 'src/use.test.tsx']);
        const output = {log: vi.fn(), error: vi.fn()};
        expect(checkLint(root, [], output)).toBe(true);
        expect(output.log).toHaveBeenCalledWith('Biome passed (0 files).');
    });

    it('reports the source location for both rule violations and parser errors', () => {
        const output = {log: vi.fn(), error: vi.fn()};
        write('good.ts', 'export {};');
        expect(checkLint(root, undefined, output)).toBe(true);
        expect(output.log).toHaveBeenCalledWith('Biome passed (1 file).');
        write('broken file.ts', 'const = ;');
        write('-bad.js', 'debugger;');
        expect(checkLint(root, undefined, output)).toBe(false);
        expect(output.error).toHaveBeenCalledWith(expect.stringMatching(/^-bad\.js:1:1 \[lint\/suspicious\/noDebugger\]/));
        expect(output.error).toHaveBeenCalledWith(expect.stringMatching(/^broken file\.ts:1:\d+ \[parse\]/));
        write('biome.json', JSON.stringify({linter: {rules: {preset: 'none', suspicious: {noDebugger: 'warn'}}}}));
        expect(checkLint(root, ['-bad.js'], output)).toBe(true);
        expect(output.log).toHaveBeenCalledWith(expect.stringContaining('[lint/suspicious/noDebugger]'));
    });

    it('surfaces Biome configuration errors and unsupported tracked files', () => {
        const output = {log: vi.fn(), error: vi.fn()};
        write('node_modules/pkg/tracked.js', 'export {};');
        execFileSync('git', ['add', '-f', '--', 'node_modules/pkg/tracked.js'], {cwd: root});
        expect(checkLint(root, undefined, output)).toBe(false);
        expect(output.error).toHaveBeenCalledWith(expect.stringContaining('node_modules/pkg/tracked.js'));
        write('biome.json', '{');
        expect(() => checkLint(root, undefined, output)).toThrow(/configuration|deserializ|biome\.json/i);
    });
});
