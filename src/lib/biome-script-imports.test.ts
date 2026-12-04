import {spawnSync} from 'node:child_process';
import {copyFileSync, cpSync, mkdirSync, mkdtempSync, rmSync, writeFileSync} from 'node:fs';
import {dirname, resolve} from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {expect, it} from 'vitest';

const project = fileURLToPath(new URL('../..', import.meta.url));

it('enforces script ownership on literal module references in Biome', () => {
    const fixtures = resolve(project, 'temp/lint/script-boundary');
    mkdirSync(fixtures, {recursive: true});
    const root = mkdtempSync(resolve(fixtures, 'checkout (script tests) '));
    try {
        copyFileSync(resolve(project, 'biome.json'), resolve(root, 'biome.json'));
        cpSync(resolve(project, 'lint'), resolve(root, 'lint'), {recursive: true});
        const command = resolve(root, 'src/scripts/a space.ts').replaceAll('\\', '/');
        const files: Record<string, string[]> = {
            'src/lib/imports.ts': [
                "import '../scripts/check';",
                "import type {Options} from '../scripts/check.js';",
                "export type {Options} from '../scripts/check.ts';",
                "export * from '../../scripts/start.mjs';",
                "import cli = require('../scripts/check');",
                "type T = typeof import('../scripts/check');",
                "const a = import(`../scripts/check.ts`, {with: {type: 'javascript'}});",
                "const b = require('../scripts/check');",
                "const c = module.require('../scripts/check');",
                "import '/scripts/../scripts/check.ts?raw';",
                'import ' + JSON.stringify('/@fs/' + command + '?url') + ';',
                'import ' + JSON.stringify(pathToFileURL(command).href + '#data') + ';',
                "import './scripts/private-helpers';",
                "import './nested/../sibling';",
                "import '../scripts-old/check';",
                "import 'scripts/package';",
                "import '../../../scripts/outside-this-checkout';",
                "const path = '../scripts/check';",
                "const lazy = import(path);",
                "const name = import(`../scripts/${path}`);",
                "require.resolve('../scripts/check');",
                "mocks.require('../scripts/check');",
                "new URL('../scripts/check', import.meta.url);",
            ],
            'src/scripts/command.ts': [
                "import './sibling';",
                "export {x} from './sub/../sibling.js';",
                "import '../lib/sibling';",
            ],
            'scripts/command.cjs': [
                "require('./sibling');",
                "require('../src/scripts/cli');",
                "require('../src/lib/sibling');",
            ],
            'vite.config.js': ["import './scripts/launch.mjs';", "import './src/scripts/check';", "import './src/lib/helper';",
                "import '../../scripts/peer';"],
            'tools/feature.ts': ["import '../src/scripts/check';", "import './sibling';", "import './scripts/helper';",
                "import '../../scripts/peer';", "import '../scripts/peer';"],
            'tools/extra/src/scripts/example.ts': [
                "import './sibling';",
                "import '../../scripts/lookalike';",
                "import '../../../../src/scripts/real-command';",
                "import '../../../../scripts/launcher';",
                "import '../../../../../scripts/outside-this-checkout';",
            ],
            'src/lib/area/src/demo.ts': ["import './scripts/local';", "import '../../../scripts/real-command';"],
        };
        for (const [file, lines] of Object.entries(files)) {
            const target = resolve(root, file);
            mkdirSync(dirname(target), {recursive: true});
            writeFileSync(target, lines.join('\n'));
        }
        const cli = resolve(project, 'node_modules/@biomejs/biome/bin/biome');
        const result = spawnSync(process.execPath, [cli, 'lint', '--vcs-enabled=false', '--reporter=json',
            '--max-diagnostics=none', ...Object.keys(files)], {cwd: root, encoding: 'utf8'});
        expect(result.status, result.stderr).toBe(1);
        const report: {diagnostics: {message: string; location: {path: string; start: {line: number}}}[]} =
            JSON.parse(result.stdout);
        const violations = Object.fromEntries(Object.keys(files).map(file => [file, report.diagnostics
            .filter(diagnostic => diagnostic.location.path.replaceAll('\\', '/') === file)
            .map(diagnostic => diagnostic.location.start.line)]));
        expect(violations).toEqual({
            'src/lib/imports.ts': [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
            'src/scripts/command.ts': [1, 2], 'scripts/command.cjs': [1, 2],
            'vite.config.js': [1, 2], 'tools/feature.ts': [1, 5],
            'tools/extra/src/scripts/example.ts': [3, 4], 'src/lib/area/src/demo.ts': [2],
        });
        expect(report.diagnostics.every(diagnostic => diagnostic.message.startsWith('Imports script '))).toBe(true);
    } finally { rmSync(root, {recursive: true, force: true}); }
});
