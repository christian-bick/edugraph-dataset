import {spawnSync} from 'node:child_process';
import {copyFileSync, cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync} from 'node:fs';
import {dirname, resolve} from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {afterEach, beforeEach, expect, it} from 'vitest';

const project = fileURLToPath(new URL('../..', import.meta.url));

let root: string;

beforeEach(() => {
    const fixtures = resolve(project, 'temp/lint/script-boundary');
    mkdirSync(fixtures, {recursive: true});
    root = mkdtempSync(resolve(fixtures, 'checkout (dependency tests) '));
    copyFileSync(resolve(project, 'biome.json'), resolve(root, 'biome.json'));
    cpSync(resolve(project, 'lint'), resolve(root, 'lint'), {recursive: true});
});

afterEach(() => rmSync(root, {recursive: true, force: true}));

function lint(files: Record<string, string[]>, expectedStatus = 1) {
    for (const [file, lines] of Object.entries(files)) {
        const target = resolve(root, file);
        mkdirSync(dirname(target), {recursive: true});
        writeFileSync(target, lines.join('\n'));
    }
    const cli = resolve(project, 'node_modules/@biomejs/biome/bin/biome');
    const result = spawnSync(process.execPath, [cli, 'lint', '--vcs-enabled=false', '--reporter=json',
        '--max-diagnostics=none', ...Object.keys(files)], {cwd: root, encoding: 'utf8'});
    if (result.error) throw result.error;
    expect(result.status, result.stderr + result.stdout).toBe(expectedStatus);
    const report: {diagnostics: {category: string; severity: string; message: string; location: {path: string; start: {line: number}}}[]} =
        JSON.parse(result.stdout);
    for (const diagnostic of report.diagnostics) {
        expect(diagnostic, diagnostic.message).toMatchObject({category: 'plugin', severity: 'error'});
        expect(Object.hasOwn(files, diagnostic.location.path.replaceAll('\\', '/')), diagnostic.message).toBe(true);
    }
    const violations = Object.fromEntries(Object.keys(files).map(file => [file, [...new Set(report.diagnostics
        .filter(diagnostic => diagnostic.location.path.replaceAll('\\', '/') === file)
        .map(diagnostic => diagnostic.location.start.line))].sort((a, b) => a - b)]));
    return {violations, diagnostics: report.diagnostics};
}

it('enforces script ownership on literal module references in Biome', () => {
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
            "import './scripts-old/check';",
            "import 'edugraph-ts/generated';",
            "import '../../../scripts/outside-this-checkout';",
            "const path = '../scripts/check';",
            "const lazy = import(path);",
            "const name = import(`../scripts/${path}`);",
            "require.resolve('../scripts/check');",
            "mocks.require('../scripts/check');",
            "new URL('../scripts/check', import.meta.url);",
            String.raw`import '../scrip\u0074s/check.ts';`,
            String.raw`export * from '..\x2fscripts/check.ts';`,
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
    const {violations, diagnostics} = lint(files);
    expect(violations).toEqual({
        'src/lib/imports.ts': [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 24, 25],
        'src/scripts/command.ts': [1, 2], 'scripts/command.cjs': [1, 2],
        'vite.config.js': [1, 2], 'tools/feature.ts': [1, 5],
        'tools/extra/src/scripts/example.ts': [3, 4], 'src/lib/area/src/demo.ts': [2],
    });
    expect(diagnostics.every(diagnostic => diagnostic.message.startsWith('Imports script '))).toBe(true);
});

it('enforces the documented module roles on imports and re-exports, including both sides of shared browser APIs', () => {
    const cases: Record<string, {allowed: string[]; forbidden: string[]}> = {
        'src/scripts/run.ts': {
            allowed: ["import {run} from '../lib/report.ts';", "import 'node:fs';"],
            forbidden: ["import './peer.ts';", "import '../generators/counting/dots/generator.ts';"],
        },
        'vite.config.js': {
            allowed: ["import {defineConfig} from 'vite';", "import './src/lib/report.ts';"],
            forbidden: ["import './src/visuals/views/counting/grid/view.tsx';"],
        },
        'src/lib/report.ts': {
            allowed: [
                "import './matching.ts';", "import type {ProblemGenerator} from '../types/ml-engine.ts';",
                "import '../validation/label-dependencies.ts';", "import {readFileSync} from 'node:fs';",
                "import {pathToFileURL} from 'node:url';", "await import(pathToFileURL(discoveredFile).href);",
                "readFileSync('out/dataset-ccss/current.json', 'utf8');",
                "import type {Snapshot} from '../standards-explorer/types.ts';",
                "import {type TargetSummary} from '../standards-explorer/types.ts';",
                "export type {Snapshot} from '../standards-explorer/types.ts';",
                "export {type TargetSummary} from '../standards-explorer/types.ts';",
            ],
            forbidden: [
                "import '../spec/ccss/grade-01.ts';", "import '../generators/counting/dots/spec.ts';",
                "export * from '../generators/counting/dots/generator.ts';", "import '../generators/counting/dots/domain.ts';",
                "import '../visuals/views/counting/grid/view.tsx';", "import '../standards-explorer/store.ts';",
                "import {type Snapshot, makeSnapshot} from '../standards-explorer/types.ts';",
                "export {type TargetSummary, makeSummary} from '../standards-explorer/types.ts';",
                "import {} from '../standards-explorer/types.ts';",
                "import '../../out/dataset-ccss/current.json';", "import './report.test.ts';",
            ],
        },
        'src/types/contract.ts': {
            allowed: ["export type {AbstractProblem} from './ml-engine.ts';", "import {Scope} from 'edugraph-ts/generated';"],
            forbidden: [
                "export * from '../lib/matching.ts';", "import '../scripts/check-all.ts';", "export * from 'node:fs/promises';",
                "import type {Spec} from '../generators/counting/dots/spec.ts';", "import '../standards-explorer/App.tsx';",
            ],
        },
        'src/validation/rules.ts': {
            allowed: ["import './label-dependencies.ts';", "import type {LabelRule} from '../types/label-dependencies.ts';",
                "import {Area} from 'edugraph-ts/generated';"],
            forbidden: ["import 'fs/promises';", "import '../lib/audit-label-dependencies.ts';",
                "import '../spec/ccss/grade-01.ts';"],
        },
        'src/spec/ccss/grade.ts': {
            allowed: ["import DatasetPermutationBuilder from '../../lib/dataset-permutation-builder.ts';",
                "import type {CompetencyTarget} from '../../types/ml-engine.ts';", "import {Ability} from 'edugraph-ts';"],
            forbidden: ["import '../../lib/matching.ts';", "import '../../generators/counting/dots/generator.ts';",
                "import '../../visuals/views/counting/grid/view.tsx';"],
        },
        'src/generators/counting/dots/spec.ts': {
            allowed: ["import type {GeneratorSpec} from '../../../types/generator-spec.ts';",
                "import '../../../lib/resolvers.ts';", "import './profiles.ts';", "import '../counting-profiles.ts';"],
            forbidden: ["import './generator.ts';", "import '../../../lib/dataset-store.ts';"],
        },
        'src/generators/counting/dots/generator.ts': {
            allowed: ["import './spec.ts';", "import './domain.ts';", "import './domain/operands.ts';", "import '../shared-math.ts';",
                "import {random} from '../../../lib/random.ts';", "import type {ProblemGenerator} from '../../../types/ml-engine.ts';"],
            forbidden: ["import '../other/domain.ts';", "import '../../../visuals/views/counting/grid/view.tsx';",
                "import '../../../lib/dataset-store.ts';", "import '../../../lib/matching.ts';", "import './range-fixtures.ts';"],
        },
        'src/visuals/views/counting/grid/spec.ts': {
            allowed: ["import type {ViewSpec} from '../../../../types/view-spec.ts';", "import '../../../../lib/resolvers.ts';"],
            forbidden: ["import './view.tsx';", "import './fragments/Draw.tsx';",
                "import './fragments/Draw';", "import './fragments/Draw.js';",
                "export * from '../../../../generators/counting/dots/generator.ts';"],
        },
        'src/visuals/views/counting/grid/view.tsx': {
            allowed: ["import './spec.ts';", "import './draw.ts';", "import './fragments/Draw.tsx';", "import '../../withConfig.tsx';",
                "import '../../../components/TenFrame.tsx';", "import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';",
                "import 'react-dom/client';", "import '../../../../tailwind.css';"],
            forbidden: ["import '../different-grid/draw.ts';", "import '../different-grid/PrivateWidget.tsx';",
                "import '../different-grid/PrivateWidget';", "import '../../../../generators/counting/dots/domain.ts';",
                "import '../../../../lib/dataset-store.ts';", "import 'node:fs';"],
        },
        'src/visuals/views/counting/grid/fragments/Draw.tsx': {
            allowed: ["import 'react';", "import '../spec.ts';", "import '../../../../components/TenFrame.tsx';"],
            forbidden: ["export * from 'node:fs';"],
        },
        'src/visuals/components/TenFrame.tsx': {
            allowed: ["import 'react';", "import '../helpers/layout.ts';"],
            forbidden: ["export * from 'fs/promises';", "import {} from 'node:fs';"],
        },
        'src/standards-explorer/App.tsx': {
            allowed: ["import './store.ts';", "import type {Snapshot} from './types.ts';", "import '../lib/asset-index-reader.ts';",
                "fetch('/coverage/latest/manifest.json');"],
            forbidden: ["export * from 'node:child_process';", "import '../lib/matching.ts';",
                "import '../lib/asset-index.ts';", "import '../../public/coverage/latest/manifest.json';"],
        },
        'src/lib/asset-index-reader.ts': {
            allowed: ["import './label-set-identity.ts';"],
            forbidden: ["import './asset-index.ts';", "import './ontology.ts';", "import 'edugraph-ts/generated';",
                "import './final-annotations.ts';", "export * from 'node:fs/promises';"],
        },
        'src/lib/asset-index.ts': {
            allowed: ["import type {CompetencyTarget} from '../types/ml-engine.ts';"],
            forbidden: ["export * from 'node:fs/promises';", "export * from './dataset-store.ts';"],
        },
        'src/lib/report.it.test.ts': {
            allowed: ["import './report.ts';", "import '../generators/counting/dots/generator.ts';",
                "import '../visuals/views/counting/grid/view.tsx';", "import '../test/fixtures.ts';", "import 'node:fs';"],
            forbidden: ["import '../scripts/run.ts';", "import '../scripts/command.it.test.ts';"],
        },
        'src/scripts/command.it.test.ts': {
            allowed: ["import 'vitest';", "import '../test/fixtures.ts';", "import '../generators/counting/dots/generator.ts';"],
            forbidden: ["import './run';"],
        },
        'src/generators/counting/dots/range-fixtures.ts': {
            allowed: ["import './generator.ts';", "import '../../../test/fixtures.ts';"],
            forbidden: ["export * from '../../../scripts/run.ts';"],
        },
    };
    const files = Object.fromEntries(Object.entries(cases).map(([file, {allowed, forbidden}]) => [file, [...allowed, ...forbidden]]));
    const {violations} = lint(files);
    for (const [file, {allowed, forbidden}] of Object.entries(cases)) {
        expect.soft(violations[file], file).toEqual(forbidden.map((_, index) => allowed.length + index + 1));
    }
});

it('changes enforcement when a permitted dependency is added to the checkout configuration', () => {
    const files = {'src/types/contract.ts': ["export * from '../lib/internal.ts';"]};
    expect(lint(files).violations['src/types/contract.ts']).toEqual([1]);
    const policy = readFileSync(new URL('../../lint/module-dependencies.config.js', import.meta.url), 'utf8');
    writeFileSync(resolve(root, 'lint/module-dependencies.config.js'),
        policy + '\nallowedDependencies.contract = [...allowedDependencies.contract, "harness"];\n');
    expect(lint(files, 0).diagnostics).toEqual([]);
});
