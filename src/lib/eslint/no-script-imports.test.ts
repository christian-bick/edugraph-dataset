import {mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync} from 'node:fs';
import {dirname, resolve} from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';
import tsParser from '@typescript-eslint/parser';
import {ESLint} from 'eslint';
import {afterEach, beforeEach, describe, expect, it} from 'vitest';
import {isScriptDirectoryFile, isScriptImportSource, noScriptImports, SCRIPT_IMPORT_GLOB} from './no-script-imports.ts';

const fixtures = fileURLToPath(new URL('../../../temp/lint/rule/', import.meta.url));
let root: string;

function write(file: string, content = ''): void {
    const path = resolve(root, file);
    mkdirSync(dirname(path), {recursive: true});
    writeFileSync(path, content);
}

beforeEach(() => {
    mkdirSync(fixtures, {recursive: true});
    root = mkdtempSync(resolve(fixtures, 'repo-'));
    write('src/scripts/cli.ts', 'export interface Options {}');
    write('scripts/launcher.mjs');
    write('src/lib/helper.ts');
});

afterEach(() => rmSync(root, {recursive: true, force: true}));

async function lint(file: string, cwd = root) {
    const [result] = await new ESLint({cwd, overrideConfigFile: true, overrideConfig: {
        files: [SCRIPT_IMPORT_GLOB],
        settings: {'edugraph/repositoryRoot': root},
        languageOptions: {parser: tsParser, parserOptions: {jsDocParsingMode: 'all'}},
        plugins: {edugraph: {rules: {'no-script-imports': noScriptImports}}},
        rules: {'edugraph/no-script-imports': 'error'},
    }}).lintFiles([resolve(root, file)]);
    for (const message of result.messages) expect(message.ruleId, message.message).toBe('edugraph/no-script-imports');
    return result.messages;
}

const diagnostic = (target: string) => `Imports script ${target}. Invoke the command or move the shared operation to src/lib/.`;

describe('edugraph/no-script-imports', () => {
    it('reports the source location for every literal module edge, including type-only and lazy edges', async () => {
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
        const issues = await lint('src/lib/use.test.ts');
        expect(issues.map(issue => issue.line)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 10, 11, 12]);
        expect(issues.every(issue => issue.message === diagnostic('src/scripts/cli.ts'))).toBe(true);
        expect(issues[0].column).toBe(8);
        expect(issues.find(issue => issue.line === 10)?.column).toBe(13);
    });

    it('recognizes type imports in JS documentation', async () => {
        write('src/use.cjs', [
            "/** @typedef {import('./scripts/cli.ts').Options} Settings */",
            'let settings;',
            "/** @import {Options} from './scripts/cli.ts' */",
            'let options;',
        ].join('\n'));
        expect((await lint('src/use.cjs')).map(issue => issue.line)).toEqual([1, 3]);
    });

    it('resolves inherited TS aliases, directory indexes, Vite paths and explicit file URLs from a subdirectory', async () => {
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
        expect((await lint('src/use.mts', resolve(root, 'src'))).map(issue => issue.message)).toEqual([
            'src/scripts/group/index.ts', 'src/scripts/group/index.ts', ...Array(4).fill('src/scripts/a space.mts'),
            'scripts/launch.sh', 'scripts/launcher.mjs', ...(file.startsWith('/') ? ['src/scripts/a space.mts'] : []),
        ].map(diagnostic));
    });

    it('ignores plain strings, process arguments, computed module names and imports outside command directories', async () => {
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
        expect(await lint('src/lib/use.ts')).toEqual([]);
    });

    it('checks both the requested path and the final destination of directory links', async () => {
        write('src/helpers/operation.ts');
        symlinkSync(resolve(root, 'src/helpers'), resolve(root, 'src/scripts/linked-lib'), 'junction');
        symlinkSync(resolve(root, 'scripts'), resolve(root, 'src/lib/linked-commands'), 'junction');
        write('src/use.ts', [
            "import './scripts/linked-lib/operation.ts';",
            "import './lib/linked-commands/launcher.mjs';",
        ].join('\n'));
        expect((await lint('src/use.ts')).map(issue => issue.message)).toEqual([
            'src/scripts/linked-lib/operation.ts', 'scripts/launcher.mjs',
        ].map(diagnostic));
    });

    it('classifies executable and source paths on the host filesystem', async () => {
        expect(['a.d.ts', 'a.d.mts', 'a.tsx', 'a.jsx', 'a.cjs', 'a.mjs', 'a.cts', 'a.js'].every(isScriptImportSource)).toBe(true);
        expect(['a.py', 'src/scripts/launcher.sh', 'a.ts.txt'].some(isScriptImportSource)).toBe(false);
        expect(['./src/scripts/x.ts', '.\\scripts\\x.sh', 'scripts/a/b.js'].every(isScriptDirectoryFile)).toBe(true);
        expect(['src/scripts-other/x', 'src/lib/scripts/x', 'scripts.ts'].some(isScriptDirectoryFile)).toBe(false);
        if (process.platform === 'win32') {
            write('src/use.ts', "import './Scripts/CLI.ts';");
            expect(isScriptDirectoryFile('src/Scripts/CLI.ts')).toBe(true);
            expect((await lint('src/USE.ts')).map(issue => issue.message)).toEqual([diagnostic('src/scripts/cli.ts')]);
        }
    });

});
