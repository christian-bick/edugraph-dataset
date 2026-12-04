import {mkdirSync, mkdtempSync, rmSync, writeFileSync} from 'node:fs';
import {join, resolve} from 'node:path';
import {Ability, Area} from 'edugraph-ts';
import {afterEach, beforeEach, expect, it, vi} from 'vitest';
import {runLabelCheck} from './label-check.ts';

const scratch = resolve(import.meta.dirname, '../../temp/command-library-tests');
let root: string;
beforeEach(() => {
    mkdirSync(scratch, {recursive: true});
    root = mkdtempSync(join(scratch, 'labels-'));
});
afterEach(() => rmSync(root, {recursive: true, force: true}));

function moduleFixture(directory: string, implementation: string, spec: string) {
    const path = join(root, directory);
    mkdirSync(path, {recursive: true});
    writeFileSync(join(path, 'spec.ts'), spec);
    const entry = join(path, directory.startsWith('src/generators') ? 'generator.ts' : 'view.tsx');
    writeFileSync(entry, implementation);
    return entry;
}

it('uses invariant and schema declarations from both roles and reports each unsupported reference once', async () => {
    moduleFixture('src/generators/example', 'Area.Addition; Area.Missing',
        `export const spec = {generalLabels: ['${Area.Addition}']}`);
    const file = moduleFixture('src/visuals/views/demo-view', 'Ability.ProcedureExecution; Area.Subtraction; Area.Subtraction',
        `export const DemoViewViewSchema = {task: ['${Ability.ProcedureExecution}']}`);
    const sink = {log: vi.fn(), error: vi.fn()};
    const issues = await runLabelCheck(root, sink);
    expect(issues).toEqual([{file, type: 'view', usedEnum: 'Area.Subtraction', used: Area.Subtraction, supported: [Ability.ProcedureExecution]}]);
    expect(sink.log).toHaveBeenCalledWith(JSON.stringify(issues, null, 2));
    expect(sink.error).not.toHaveBeenCalled();
});

it('skips unused specs and reports load errors to the supplied sink', async () => {
    moduleFixture('src/generators/unused', 'export {}', "throw new Error('unused')");
    moduleFixture('src/generators/broken', 'Area.Addition', "throw new Error('broken')");
    const sink = {log: vi.fn(), error: vi.fn()};
    expect(await runLabelCheck(root, sink)).toEqual([]);
    expect(sink.log).toHaveBeenCalledWith('ALL GOOD');
    expect(sink.error).toHaveBeenCalledTimes(1);
    expect(sink.error).toHaveBeenCalledWith(expect.stringContaining('broken'), expect.any(Error));
});
