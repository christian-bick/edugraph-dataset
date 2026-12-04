import {spawnSync} from 'node:child_process';
import {appendFileSync, copyFileSync, mkdirSync, mkdtempSync, rmSync, writeFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {afterEach, beforeEach, describe, expect, it} from 'vitest';

const cli = createRequire(import.meta.url).resolve('@biomejs/biome/bin/biome');
const plugin = fileURLToPath(new URL('../../lint/import-forms.js', import.meta.url));
const scratch = fileURLToPath(new URL('../../temp/biome-switch/forms-tests/', import.meta.url));
let root: string;

beforeEach(() => {
    mkdirSync(scratch, {recursive: true});
    root = mkdtempSync(resolve(scratch, 'repo-'));
    copyFileSync(plugin, resolve(root, 'plugin.js'));
    copyFileSync(new URL('../../lint/module-dependencies.config.js', import.meta.url), resolve(root, 'module-dependencies.config.js'));
    writeFileSync(resolve(root, 'biome.json'), JSON.stringify({
        root: true, vcs: {enabled: false}, linter: {rules: {preset: 'none'}}, plugins: ['./plugin.js'],
    }));
});

afterEach(() => rmSync(root, {recursive: true, force: true}));

function lint(file: string, lines: string[], expectedLines: number[]) {
    writeFileSync(resolve(root, file), lines.join('\n'));
    const result = spawnSync(process.execPath, [cli, 'lint', '--config-path=./biome.json', '--reporter=json', file],
        {cwd: root, encoding: 'utf8'});
    if (result.error) throw result.error;
    expect(result.status, result.stderr).toBe(expectedLines.length ? 1 : 0);
    const diagnostics = JSON.parse(result.stdout).diagnostics as {
        category: string, severity: string, message: string, location: {start: {line: number}},
    }[];
    expect(diagnostics.map(d => [d.category, d.severity, d.location.start.line]), JSON.stringify(diagnostics))
        .toEqual(expectedLines.map(line => ['plugin', 'error', line]));
    return diagnostics;
}

describe('Biome import forms', () => {
    it('can change either syntax rule independently in the repository policy', () => {
        const lines = ["/** @import {X} from './types.js' */", "import(new URL('./fixed.js', import.meta.url));"];
        lint('module.js', lines, [1, 2]);
        const config = resolve(root, 'module-dependencies.config.js');
        appendFileSync(config, '\nimportFormRules.noJsdocTypeImport = false;\n');
        lint('module.js', lines, [2]);
        appendFileSync(config, '\nimportFormRules.noJsdocTypeImport = true;\nimportFormRules.noLiteralUrlImport = false;\n');
        lint('module.js', lines, [1]);
    });

    it('reports the literal path in fixed URL imports while preserving discovery and non-import URL uses', () => {
        const diagnostics = lint('module.ts', [
            "import(new URL('./fixed.ts', import.meta.url));",
            "import((new URL(`./fixed.ts`, (import.meta.url))).href);",
            "import(new URL('./fixed.ts', import.meta.url), {with: {type: 'json'}});",
            "import(new URL(`./${name}.ts`, import.meta.url));",
            "import(new URL(path, import.meta.url).href);",
            "import(pathToFileURL(specPath).href);",
            "import(new URL('./fixed.ts', other.url));",
            "const url = new URL('./asset.svg', import.meta.url);",
            "const sample = \"import(new URL('./fixed.ts', import.meta.url))\";",
            "import('./ordinary.ts');",
        ], [1, 2, 3]);
        expect(diagnostics.every(d => d.message.includes('literal module specifier'))).toBe(true);
    });

    it('reports JSDoc module tags and type imports in nested and multiline types', () => {
        const diagnostics = lint('module.js', [
            "/** @import {Options} from './options.js' */",
            'export const start = 1;',
            "/** @typedef {{value: Array<import('./types.js').Item>}} Entry */",
            'let entry;',
            '/**',
            " * @param [options] {import('./types.js').Options}",
            ' */',
            'function setup(options) {}',
            "/** @type import('./types.js').State */",
            'let state;',
            "/** @returns {Promise<import('./types.js').Result>} */",
            'function done() {}',
            "/** @satisfies {import('./types.js').Options} */",
            'let options;',
            '/** @param {{',
            " *   item: import('./items.js').Item",
            ' * }} input */',
            'function add(input) {}',
            "/** @import * as Types from './types.js' */",
            'let types;',
        ], [1, 3, 5, 9, 11, 13, 15, 19]);
        expect(diagnostics.every(d => d.message.includes('import type'))).toBe(true);
    });

    it('distinguishes actual JSDoc type syntax from documentation prose, examples and fixture strings', () => {
        lint('module.ts', [
            "const fixture = \"/** @typedef {import('./types.js').X} X */\";",
            "// @import {Options} from './options.js'",
            "/* @param {import('./types.js').X} value */",
            "/** Use import('./file.js') here to load it asynchronously. */",
            "/** @returns {string} Example: import('./file.js') */",
            "/** @example const value = import('./file.js'); */",
            "/** @type {\"import('./file.js')\"} */",
            '/** An @import is not used here. */',
            "/** @example See @import {Options} from './options.js' in the documentation. */",
            '/** @example CSS syntax:',
            " * @import './theme.css';",
            ' */',
            "/** @type string See import('./file.js') for examples. */",
            'export const text = 1;',
        ], []);
    });

    it('checks a JSDoc-only CommonJS file through its actual comment trivia', () => {
        lint('types.cjs', ["/** @import Options from './options.js' */"], [1]);
    });
});
