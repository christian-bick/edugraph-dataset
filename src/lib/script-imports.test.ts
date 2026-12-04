import {execFileSync} from 'node:child_process';
import {mkdirSync, mkdtempSync, rmSync, symlinkSync, unlinkSync, writeFileSync} from 'node:fs';
import {dirname, resolve} from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest';
import {checkScriptImports, findScriptImports, isScriptDirectoryFile, isScriptImportSource} from './script-imports.ts';

const fixtures = fileURLToPath(new URL('../../temp/script-imports/fixtures/', import.meta.url));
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
    write('src/scripts/cli.ts', 'export interface Options {}');
    write('scripts/launcher.mjs');
    write('src/lib/helper.ts');
});

afterEach(() => rmSync(root, {recursive: true, force: true}));

describe('script import boundary', () => {
    it('reports the source location for every literal module edge, including type-only and lazy edges', () => {
        write('src/lib/use.test.ts', [
            "import '../scripts/cli';",
            "import type {Options} from '../scripts/cli.js';",
            "export type {Options} from '../scripts/cli.ts';",
            "export * from '../scripts/cli';",
            "import cli = require('../scripts/cli');",
            "type T = typeof import('../scripts/cli');",
            "const a = import(`../scripts/cli.ts`, {with: {type: 'javascript'}});",
            "const b = require('../scripts/cli.ts');",
            "const c = import(",
            "    new URL('../scripts/cli.ts', import.meta.url));",
            "const d = import(new URL('../scripts/cli.ts', import.meta.url).href);",
            "const e = module.require('../scripts/cli.ts');",
        ].join('\n'));
        const issues = findScriptImports(root);
        expect(issues.map(issue => issue.line)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 10, 11, 12]);
        expect(issues.every(issue => issue.file === 'src/lib/use.test.ts' && issue.target === 'src/scripts/cli.ts')).toBe(true);
        expect(issues[0].column).toBe(8);
        expect(issues.find(issue => issue.line === 10)?.column).toBe(13);
    });

    it('recognizes type imports in JS documentation', () => {
        write('src/use.cjs', [
            "/** @typedef {import('./scripts/cli.ts').Options} Settings */",
            'let settings;',
            "/** @import {Options} from './scripts/cli.ts' */",
            'let options;',
        ].join('\n'));
        expect(findScriptImports(root).map(issue => issue.line)).toEqual([1, 3]);
    });

    it('resolves inherited TS aliases, directory indexes, Vite paths and explicit file URLs', () => {
        write('tsconfig.json', JSON.stringify({extends: './tsconfig.base.json'}));
        write('tsconfig.base.json', JSON.stringify({compilerOptions: {paths: {'@cmd/*': ['./src/scripts/*']}}}));
        write('src/scripts/group/index.ts');
        write('src/scripts/a space.mts');
        write('scripts/launch.sh');
        const file = resolve(root, 'src/scripts/a space.mts').replaceAll('\\', '/');
        const url = pathToFileURL(file).href;
        const paths = ['@cmd/group', '/scripts/group', '/scripts/a space.mjs?url', '/@fs/' + file + '?raw',
            file, url + '#data', '../scripts/launch.sh?raw', '../scripts/launcher.mjs'];
        if (file.startsWith('/')) paths.push('/@fs' + file);
        write('src/use.mts', paths.map(path => 'import ' + JSON.stringify(path)).join('\n'));
        expect(findScriptImports(root).map(issue => issue.target)).toEqual([
            'src/scripts/group/index.ts', 'src/scripts/group/index.ts', ...Array(4).fill('src/scripts/a space.mts'),
            'scripts/launch.sh', 'scripts/launcher.mjs', ...(file.startsWith('/') ? ['src/scripts/a space.mts'] : []),
        ]);
    });

    it('ignores plain strings, process arguments, computed module names and imports outside command directories', () => {
        write('src/scripts-extra/cli.ts');
        write('src/lib/use.ts', [
            "import '../scripts-extra/cli';",
            "import './helper.ts';",
            "import 'node:child_process';",
            "const path = '../scripts/cli.ts';",
            "spawnSync('node', ['../scripts/cli.ts']);",
            "new URL('../scripts/cli.ts', import.meta.url);",
            "require.resolve('../scripts/cli.ts');",
            "mocks.require('../scripts/cli.ts');",
            "import(path);",
            "import(`../scripts/${name}`);",
            "require('../scripts/' + name);",
            "import(new URL('../scripts/cli.ts', other.url));",
            "import('file:%zz');",
            "import '#unknown';",
            "import '../scripts/missing.ts';",
            'export const answer = 42;',
            'export {answer};',
        ].join('\n'));
        expect(findScriptImports(root)).toEqual([]);
    });

    it('scans all tracked and unignored sources, and supports a scoped set of changed importers', () => {
        write('.gitignore', 'out/\nnode_modules/\n');
        write('out/bundle.js', "import '../scripts/launcher.mjs';");
        write('node_modules/pkg/index.js', "import '../../scripts/launcher.mjs';");
        write('vite.config.js', "import './scripts/launcher.mjs';");
        write('src/scripts/peer.cts', "require('./cli');");
        write('src/use.tsx', "import './scripts/cli.ts';");
        write('src/deleted.jsx', "import './scripts/cli.ts';");
        execFileSync('git', ['add', '--', 'src/deleted.jsx'], {cwd: root});
        unlinkSync(resolve(root, 'src/deleted.jsx'));
        expect(findScriptImports(root).map(issue => issue.file)).toEqual(['src/scripts/peer.cts', 'src/use.tsx', 'vite.config.js']);
        expect(findScriptImports(root, ['./src\\scripts\\peer.cts', resolve(root, 'src/use.tsx')])
            .map(issue => issue.file)).toEqual(['src/scripts/peer.cts', 'src/use.tsx']);
        expect(findScriptImports(root, [])).toEqual([]);
    });

    it('checks both the requested path and the final destination of directory links', () => {
        write('src/helpers/operation.ts');
        symlinkSync(resolve(root, 'src/helpers'), resolve(root, 'src/scripts/linked-lib'), 'junction');
        symlinkSync(resolve(root, 'scripts'), resolve(root, 'src/lib/linked-commands'), 'junction');
        write('src/use.ts', [
            "import './scripts/linked-lib/operation.ts';",
            "import './lib/linked-commands/launcher.mjs';",
        ].join('\n'));
        expect(findScriptImports(root, ['src/use.ts']).map(issue => issue.target)).toEqual([
            'src/scripts/linked-lib/operation.ts', 'scripts/launcher.mjs',
        ]);
    });

    it('classifies executable and source paths on the host filesystem', () => {
        expect(['a.d.ts', 'a.d.mts', 'a.tsx', 'a.jsx', 'a.cjs', 'a.mjs', 'a.cts', 'a.js'].every(isScriptImportSource)).toBe(true);
        expect(['a.py', 'src/scripts/launcher.sh', 'a.ts.txt'].some(isScriptImportSource)).toBe(false);
        expect(['./src/scripts/x.ts', '.\\scripts\\x.sh', 'scripts/a/b.js'].every(isScriptDirectoryFile)).toBe(true);
        expect(['src/scripts-other/x', 'src/lib/scripts/x', 'scripts.ts'].some(isScriptDirectoryFile)).toBe(false);
        if (process.platform === 'win32') {
            write('src/use.ts', "import './Scripts/CLI.ts';");
            expect(isScriptDirectoryFile('src/Scripts/CLI.ts')).toBe(true);
            expect(findScriptImports(root, ['./src/USE.ts']).map(issue => issue.target)).toEqual(['src/scripts/cli.ts']);
        }
    });

    it('prints every violation with a usable path and a nonzero-gate result', () => {
        const output = {log: vi.fn(), error: vi.fn()};
        expect(checkScriptImports(root, undefined, output)).toBe(true);
        expect(output.log).toHaveBeenCalledWith('Script import boundaries passed.');
        write('src/use.ts', "import './scripts/cli.ts';");
        expect(checkScriptImports(root, ['src/use.ts'], output)).toBe(false);
        expect(output.error).toHaveBeenCalledWith(expect.stringContaining('src/use.ts:1:8 imports script src/scripts/cli.ts'));
    });
});
