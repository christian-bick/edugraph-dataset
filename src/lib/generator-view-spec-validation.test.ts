import {mkdirSync, mkdtempSync, rmSync, writeFileSync} from 'node:fs';
import {join, resolve} from 'node:path';
import {afterEach, beforeEach, expect, it, vi} from 'vitest';
import {validateSpecs} from './generator-view-spec-validation.ts';

const fixtures = resolve(import.meta.dirname, '../../temp/script-entry-check/spec-fixtures');
let root: string;
beforeEach(() => {
    mkdirSync(fixtures, {recursive: true});
    root = mkdtempSync(join(fixtures, 'modules-'));
});
afterEach(() => rmSync(root, {recursive: true, force: true, maxRetries: 3}));

function addModule(role: 'generator' | 'view', name: string, source: string) {
    const dir = join(root, role, name);
    mkdirSync(dir, {recursive: true});
    writeFileSync(join(dir, 'spec.ts'), source);
    if (role === 'generator') writeFileSync(join(dir, 'generator.ts'), '');
}

it('collects broken exports and schema diagnostics for both roles in one pass', async () => {
    const output = {log: vi.fn(), warn: vi.fn(), error: vi.fn()};
    for (const role of ['generator', 'view'] as const) {
        addModule(role, 'broken', 'throw new Error("could not initialize fixture");');
        addModule(role, 'missing-spec', 'export const unrelated = true;');
        addModule(role, 'missing-schema', 'export const spec = {generalLabels: []};');
        const schemaName = role === 'generator' ? 'InvalidGeneratorSchema' : 'InvalidViewSchema';
        addModule(role, 'invalid', `
            export const spec = {generalLabels: ['unknown-fixture-label']};
            export const ${schemaName} = {
                empty: [], hidden: () => 1,
                fallback: [['a', 'b'], () => undefined]
            };
        `);
    }

    expect(await validateSpecs({generatorsDir: join(root, 'generator'), viewsDir: join(root, 'view')}, output))
        .toBe(false);
    const messages = output.error.mock.calls.map(args => String(args[0]));
    for (const role of ['generator', 'view']) {
        for (const message of [
            `[${role}:broken] Error validating spec`, `[${role}:missing-spec] Missing 'spec' export`,
            `[${role}:invalid] Schema parameter 'empty' has no supported capability labels`,
            `[${role}:invalid] Schema parameter 'hidden' uses an unmarked function-only resolver`,
            `[${role}:invalid] Schema parameter 'fallback' cannot resolve supported fallback`,
        ]) expect(messages).toEqual(expect.arrayContaining([expect.stringContaining(message)]));
        expect(messages.some(message => message.includes(`[${role}:missing-schema]`) && message.includes('export')))
            .toBe(true);
    }
});

it('reports missing module files when a caller requests inventory checks', async () => {
    addModule('view', 'empty', 'export const EmptyViewSchema = {}; export const spec = {generalLabels: []};');
    const output = {log: vi.fn(), warn: vi.fn(), error: vi.fn()};
    expect(await validateSpecs({
        generatorsDir: join(root, 'generator'), viewsDir: join(root, 'view'), validateInventory: true,
    }, output)).toBe(false);
    expect(output.error.mock.calls.flat().join('\n')).toContain('checklist.md');
});
