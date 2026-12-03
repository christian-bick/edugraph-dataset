import {mkdirSync, mkdtempSync, rmSync, writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {afterEach, describe, expect, it} from 'vitest';
import {isRuntimeInertTypeSource, ModelSourceIndex} from './model-source-index.ts';
import {createWorkCounters} from './work-counters.ts';

const roots: string[] = [];

function sourceFixture(files: Record<string, string>): string {
    const temp = resolve(import.meta.dirname, '../../temp');
    mkdirSync(temp, {recursive: true});
    const root = mkdtempSync(resolve(temp, 'model-source-index-'));
    roots.push(root);
    for (const [path, content] of Object.entries(files)) {
        mkdirSync(resolve(root, path, '..'), {recursive: true});
        writeFileSync(resolve(root, path), content, 'utf-8');
    }
    return root;
}

function fixture(): string {
    return sourceFixture({
        'src/view/view.tsx': `
            import {helper} from '../shared/helper.ts';
            import './style.css';
            export const icon = '/icons/cube.svg';
            export const countIcon = (name: string) => \`/icons/counting/\${name}\`;
            void helper;
        `,
        'src/shared/helper.ts': `export {value} from './value.ts';`,
        'src/shared/value.ts': 'export const value = 1;',
        'src/view/style.css': `@import './theme.css'; .x { background: url('/icons/dot.svg'); }`,
        'src/view/theme.css': '.x { color: red; }',
        'public/icons/cube.svg': '<svg/>',
        'public/icons/dot.svg': '<svg/>',
        'public/icons/counting/circle.svg': '<svg/>',
        'public/icons/counting/square.svg': '<svg/>',
        'public/icons/unrelated/clock.svg': '<svg/>',
        'src/lib/pipeline.ts': `export const pipeline = true;`
    });
}

function chainFixture(count: number): {root: string; entry: string} {
    const root = sourceFixture({});
    for (let index = 0; index < count; index++) {
        const next = index + 1 < count ? `import './file-${index + 1}.ts';\n` : '';
        const path = resolve(root, 'src', `file-${index}.ts`);
        mkdirSync(resolve(path, '..'), {recursive: true});
        writeFileSync(path, `${next}export const value${index} = ${index};\n`, 'utf-8');
    }
    return {root, entry: resolve(root, 'src', 'file-0.ts')};
}

afterEach(() => {
    for (const root of roots.splice(0)) rmSync(root, {recursive: true, force: true});
});

describe('isRuntimeInertTypeSource', () => {
    it.each([
        '',
        '// A comment only.\n',
        'export interface Contract {value: string}; export type Name = string;',
        "import type {Contract} from './runtime.ts'; export type {Contract};",
        "export type * from './runtime.ts';",
        "import type Contract = require('./runtime.ts');",
        'declare const name: string; declare function getName(): string;',
        'declare class Contract {value: string; getValue(): string;}',
        'declare global {interface Window {name: string}}',
        'declare namespace Contract {type Name = string; interface Value {name: Name}}'
    ])('accepts declarations that cannot evaluate runtime code: %s', content => {
        expect(isRuntimeInertTypeSource(content)).toBe(true);
    });

    it.each([
        'export enum Contract {Value}',
        'export const enum Contract {Value}',
        'declare enum Contract {Value}',
        'export const value = 1;',
        "import './runtime.ts'; export interface Contract {}",
        "import {Contract} from './runtime.ts'; export type Alias = Contract;",
        "import {type Contract} from './runtime.ts';",
        "export {type Contract} from './runtime.ts';",
        "import {} from './runtime.ts';",
        "export {} from './runtime.ts';",
        "import Contract = require('./runtime.ts');",
        'export default 1;',
        'namespace Contract {export interface Value {}}',
        'declare global {enum Contract {Value}}',
        'declare const value = execute();',
        'declare function execute() { return 1; }',
        'declare class Contract {value = execute()}',
        'declare class Contract {static { execute(); }}',
        'export interface Contract { broken:',
        'execute();'
    ])('retains runtime code and uncertain forms: %s', content => {
        expect(isRuntimeInertTypeSource(content)).toBe(false);
    });

    it('only classifies TypeScript sources and supports normalized or native file names', () => {
        const content = 'export interface Contract {}';
        expect(isRuntimeInertTypeSource(content, 'custom/contracts.tsx')).toBe(true);
        expect(isRuntimeInertTypeSource(content, 'custom\\contracts.ts')).toBe(true);
        expect(isRuntimeInertTypeSource(content, 'custom/contracts.d.ts')).toBe(true);
        expect(isRuntimeInertTypeSource(content, 'custom/contracts.js')).toBe(false);
        expect(isRuntimeInertTypeSource('', 'custom/empty.css')).toBe(false);
    });
});

describe('ModelSourceIndex', () => {
    it('follows only inherent local code, style, and public-asset dependencies', () => {
        const root = fixture();
        const index = new ModelSourceIndex(root);
        expect(index.dependencies([resolve(root, 'src/view/view.tsx')])
            .map(path => path.replace(root, '').replaceAll('\\', '/'))).toEqual([
            '/public/icons/counting/circle.svg',
            '/public/icons/counting/square.svg',
            '/public/icons/cube.svg',
            '/public/icons/dot.svg',
            '/src/shared/helper.ts',
            '/src/shared/value.ts',
            '/src/view/style.css',
            '/src/view/theme.css',
            '/src/view/view.tsx'
        ]);
    });

    it('can exclude presentation assets from semantic model indexing', () => {
        const root = fixture();
        const index = new ModelSourceIndex(root, {includeAssets: false});
        expect(index.dependencies([resolve(root, 'src/view/view.tsx')])
            .some(path => path.includes('public'))).toBe(false);
    });

    it('counts each cached source parse once', () => {
        const root = fixture();
        const counters = createWorkCounters();
        const index = new ModelSourceIndex(root, {includeAssets: false, counters});
        const entry = resolve(root, 'src/view/view.tsx');
        index.dependencies([entry]);
        const reads = counters.get('model_source.files_read');
        const bytes = counters.get('model_source.bytes_read');
        index.dependencies([entry]);
        expect(counters.get('model_source.files_read')).toBe(reads);
        expect(counters.get('model_source.bytes_read')).toBe(bytes);
        expect(reads).toBe(5);
        expect(bytes).toBeGreaterThan(0);
    });

    it('keeps import-closure parsing work linear in reachable files', () => {
        const run = (count: number) => {
            const {root, entry} = chainFixture(count);
            const counters = createWorkCounters();
            const index = new ModelSourceIndex(root, {includeAssets: false, counters});
            expect(index.dependencies([entry])).toHaveLength(count);
            return counters.get('model_source.files_read');
        };
        expect(run(20)).toBe(run(10) * 2);
    });

    it('keeps the complete audit closure by default and removes only safe type inputs when requested', () => {
        const root = sourceFixture({
            'custom/entry.ts': `
                import type {Contract} from './type-import.ts';
                export type {Contract} from './type-export.ts';
                import type TypeEquals = require('./type-equals.ts');
                import ValueEquals = require('./value-equals.ts');
                import {Contract as Shape} from './inert.ts';
                import {Contract as Mixed} from './mixed.ts';
                export const value = ValueEquals.value;
            `,
            'custom/inert.ts': "import type {Contract} from './hidden.ts'; export interface Contract {}",
            'custom/hidden.ts': 'export const value = 1;',
            'custom/mixed.ts': "export interface Contract {}; export {value} from './nested.ts';",
            'custom/nested.ts': 'export const value = 1;',
            'custom/type-import.ts': 'export interface Contract {}; console.log(1);',
            'custom/type-export.ts': 'export interface Contract {}; console.log(2);',
            'custom/type-equals.ts': 'export const value = 3;',
            'custom/value-equals.ts': 'export const value = 4;'
        });
        const entry = resolve(root, 'custom/entry.ts');
        const full = new ModelSourceIndex(root, {includeAssets: false});
        expect(full.dependencies([entry])).toHaveLength(9);
        expect(full.excludedTypeSourcePaths).toEqual([]);
        const runtime = new ModelSourceIndex(root, {includeAssets: false, excludeTypeOnly: true});
        expect(runtime.dependencies([entry])).toEqual([
            'custom/entry.ts', 'custom/mixed.ts', 'custom/nested.ts', 'custom/value-equals.ts'
        ].map(path => resolve(root, path)));
        expect(runtime.excludedTypeSourcePaths).toEqual([resolve(root, 'custom/inert.ts').replaceAll('\\', '/')]);
    });

    it('retains inline-only, empty, mixed, side-effect and dynamic edges to runtime modules', () => {
        const files: Record<string, string> = {
            'entry.ts': `
                import {type Contract} from './inline-import.ts';
                export {type Contract} from './inline-export.ts';
                import {} from './empty-import.ts';
                export {} from './empty-export.ts';
                import {type Contract, value} from './mixed-import.ts';
                import Default, {type Contract as Alias} from './default-import.ts';
                import './side-effect.ts';
                void import('./dynamic.ts');
                const required = require('./require.ts');
                export {value, Default, required};
            `
        };
        const targets = ['inline-import', 'inline-export', 'empty-import', 'empty-export',
            'mixed-import', 'default-import', 'side-effect', 'dynamic', 'require'];
        for (const target of targets) files[`${target}.ts`] = 'export interface Contract {}; export const value = 1;';
        const root = sourceFixture(files);
        const index = new ModelSourceIndex(root, {excludeTypeOnly: true});
        expect(index.dependencies([resolve(root, 'entry.ts')])).toHaveLength(targets.length + 1);
        expect(index.excludedTypeSourcePaths).toEqual([]);
    });

    it('retains inert immediate targets when an edge can observe their module presence or exports', () => {
        const files: Record<string, string> = {
            'entry.ts': `
                import './side-effect.ts';
                import {} from './empty-import.ts';
                export {} from './empty-export.ts';
                export {Contract} from './named-export.ts';
                export * from './star-export.ts';
                import {type Contract as Inline} from './inline-import.ts';
                export {type Contract} from './inline-export.ts';
                import * as namespace from './namespace.ts';
                export const names = Object.keys(namespace);
                void import('./dynamic.ts');
                const required = require('./require.ts');
                import Equals = require('./equals.ts');
                export {required, Equals};
            `
        };
        const targets = ['side-effect', 'empty-import', 'empty-export', 'named-export', 'star-export',
            'inline-import', 'inline-export', 'namespace', 'dynamic', 'require', 'equals'];
        for (const target of targets) files[`${target}.ts`] = 'export interface Contract {}';
        const root = sourceFixture(files);
        const index = new ModelSourceIndex(root, {excludeTypeOnly: true});
        expect(index.dependencies([resolve(root, 'entry.ts')])).toHaveLength(targets.length + 1);
        expect(index.excludedTypeSourcePaths).toEqual([]);
    });

    it('restores a previously omitted target if another path reaches it through a guaranteed runtime edge', () => {
        const root = sourceFixture({
            'entry.ts': "import {Contract} from './a-types.ts'; import {value} from './z-runtime.ts'; export {value};",
            'a-types.ts': 'export interface Contract {}',
            'z-runtime.ts': "export * from './a-types.ts'; export const value = 1;"
        });
        const index = new ModelSourceIndex(root, {excludeTypeOnly: true});
        expect(index.dependencies([resolve(root, 'entry.ts')])).toEqual(
            ['a-types.ts', 'entry.ts', 'z-runtime.ts'].map(path => resolve(root, path)));
    });

    it('keeps inert roots, caches classification once, and accumulates omitted targets across closures', () => {
        const root = sourceFixture({
            'a.ts': "import {A} from './types/a.ts'; import {B} from './types/b.ts'; export const value = 1;",
            'b.ts': "import {B} from './types/b.ts'; export const value = 2;",
            'types/a.ts': 'export interface A {}',
            'types/b.ts': 'export type B = string;'
        });
        const counters = createWorkCounters();
        const index = new ModelSourceIndex(root, {excludeTypeOnly: true, includeAssets: false, counters});
        const a = resolve(root, 'a.ts');
        const b = resolve(root, 'b.ts');
        expect(index.dependencies([b])).toEqual([b]);
        expect(index.excludedTypeSourcePaths).toEqual([resolve(root, 'types/b.ts').replaceAll('\\', '/')]);
        expect(index.dependencies([a, b])).toEqual([a, b]);
        const excluded = ['types/a.ts', 'types/b.ts'].map(path => resolve(root, path).replaceAll('\\', '/'));
        expect(index.excludedTypeSourcePaths).toEqual(excluded);
        expect(index.dependencies([resolve(root, 'types/a.ts')])).toEqual([resolve(root, 'types/a.ts')]);
        expect(index.dependencies([a, b])).toEqual([a, b]);
        expect(index.excludedTypeSourcePaths).toEqual(excluded);
        expect(counters.get('model_source.files_read')).toBe(4);
    });

    it('retains presentation dependencies in runtime mode and leaves files outside the project unclassified', () => {
        const root = fixture();
        writeFileSync(resolve(root, 'outside.ts'), 'export interface Outside {}');
        writeFileSync(resolve(root, 'src/view/entry.ts'), "import '../../outside.ts'; import './view.tsx';");
        const index = new ModelSourceIndex(resolve(root, 'src'), {excludeTypeOnly: true});
        const entry = resolve(root, 'src/view/entry.ts');
        expect(index.dependencies([entry])).toContain(resolve(root, 'src/view/style.css'));
        expect(index.dependencies([entry])).not.toContain(resolve(root, 'outside.ts'));
        expect(index.excludedTypeSourcePaths).toEqual([]);
        const withAssets = new ModelSourceIndex(root, {excludeTypeOnly: true});
        expect(withAssets.dependencies([resolve(root, 'src/view/view.tsx')])).toContain(resolve(root, 'public/icons/cube.svg'));
    });

    it('restores a formerly omitted ordinary target when it gains runtime code', () => {
        const root = sourceFixture({
            'entry.ts': "import {Contract} from './contract.ts'; export const value = 1;",
            'contract.ts': 'export interface Contract {}'
        });
        const entry = resolve(root, 'entry.ts');
        const target = resolve(root, 'contract.ts');
        expect(new ModelSourceIndex(root, {excludeTypeOnly: true}).dependencies([entry])).toEqual([entry]);
        writeFileSync(target, 'export interface Contract {}; export enum Added {Value}');
        const next = new ModelSourceIndex(root, {excludeTypeOnly: true});
        expect(next.dependencies([entry])).toEqual([target, entry]);
        expect(next.excludedTypeSourcePaths).toEqual([]);
    });
});
