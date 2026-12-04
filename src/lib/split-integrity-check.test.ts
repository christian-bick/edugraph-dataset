import {resolve} from 'node:path';
import {expect, it, vi} from 'vitest';
import {planCompatibility} from './compatibility.ts';
import {emptyDatasetSnapshot, type StoredDatasetRow} from './dataset-store.ts';
import {runSplitIntegrityCheck} from './split-integrity-check.ts';

const root = resolve(import.meta.dirname, '../../temp/script-entry-check/split-fixtures');
const output = () => ({log: vi.fn(), error: vi.fn()});

function row(target: string, split: 'train' | 'val', content: string): StoredDatasetRow {
    return {
        file_name: `${target}-${split}.png`, sample_key: `${target}#gen#view#${split}#question#inst:0`,
        spec: 'example', target_id: target, generator: 'gen', view: 'view', mode: 'question', instance: 0,
        content_fingerprint: content, task_fingerprint: content, labels: ['Addition'],
    };
}

function snapshot(train: StoredDatasetRow[], val: StoredDatasetRow[]) {
    return {...emptyDatasetSnapshot(root), rows: (split: 'train' | 'val') => split === 'train' ? train : val};
}

it.each([
    {spec: undefined, diagnostic: 'The --spec parameter is required'},
    {spec: 'union', diagnostic: 'released union contains compact training metadata'},
    {spec: 'example', diagnostic: 'No train metadata found'},
])('rejects unusable standard $spec with a diagnostic', ({spec, diagnostic}) => {
    const sink = output();
    expect(runSplitIntegrityCheck(root, spec, sink)).toBe(false);
    expect(sink.error).toHaveBeenCalledWith(expect.stringContaining(diagnostic));
});

it('audits both splits of the snapshot supplied by the caller', () => {
    const train = [row('addition', 'train', 'first')];
    const val = [row('addition', 'val', 'second')];
    const sink = output();
    expect(runSplitIntegrityCheck(root, 'example', sink, snapshot(train, val))).toBe(true);
    expect(sink.log).toHaveBeenCalledWith(expect.stringContaining('1 train / 1 validation'));
    expect(sink.error).not.toHaveBeenCalled();

    expect(runSplitIntegrityCheck(root, 'example', sink, snapshot(train, []))).toBe(true);
    expect(sink.log).toHaveBeenCalledWith(expect.stringContaining('No validation rows'));
});

it('reports both cross-split leakage and duplicated tasks as failures', () => {
    const train = [row('addition', 'train', 'same'), row('subtraction', 'train', 'same')];
    const val = [row('addition', 'val', 'same')];
    const sink = output();
    expect(runSplitIntegrityCheck(root, 'example', sink, snapshot(train, val))).toBe(false);
    expect(sink.error).toHaveBeenCalledWith(expect.stringContaining('already present in train'));
    expect(sink.error).toHaveBeenCalledWith(expect.stringContaining('duplicated configured task'));
});

it('reports missing coverage from the pinned matching plans even when neither split has rows', () => {
    const identity = {targetId: 'target', generatorId: 'gen', viewId: 'view'};
    const result = planCompatibility({identity, fields: [], targetLabels: [], generatorLabels: [], viewLabels: []});
    if (!result.supported) throw new Error('Expected the unrestricted test target to match');
    const buildManifest = {dependency_graph: {matching_index: {
        generation_plans_by_target: {target: {'gen#view': result.plan}},
    }}};
    const sink = output();
    expect(runSplitIntegrityCheck(root, 'example', sink, {...snapshot([], []), buildManifest})).toBe(true);
    expect(sink.log).toHaveBeenCalledWith(expect.stringContaining('1 tuple(s) have no training evidence'));
    expect(sink.log).toHaveBeenCalledWith(expect.stringContaining('target#gen#view'));
    expect(sink.error).not.toHaveBeenCalled();
});
