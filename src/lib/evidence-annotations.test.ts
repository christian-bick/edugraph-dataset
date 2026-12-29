import {expect, it} from 'vitest';
import {annotationSnapshots} from './evidence-annotations.ts';
import type {EvidenceManifest, PoolSample} from './evidence-manifest.ts';

function sample(mode: string): PoolSample {
    return {split: 'train', qaKey: mode, image: {sha256: mode, bytes: 42},
        row: {spec: 'owner', target_id: 'target', generator: 'add', view: 'boxes', instance: 0,
            mode, sample_key: mode, file_name: mode, content_fingerprint: 'sum', task_fingerprint: 'sum'}};
}

const specs = ['first', 'second'];
const manifest: EvidenceManifest = {schema: 1, renderer: 'renderer', specs: [...specs, 'empty'],
    samples: [sample('question'), sample('solution')], historical: [], sources: {},
    paths: [{key: 'add', spec: 'owner', targetId: 'target', isolated: false, renderHash: 'h', validationAttempted: true,
        consumers: specs.map(spec => ({spec, ids: [spec], plan: 'hash', dimension: 'content'})),
        bindings: [{index: 0, selections: []}]}]};

it('retains the owner and inspects a single-mode companion once without crediting it to a consumer', () => {
    const [first, second] = annotationSnapshots(manifest, 'pin', specs, true);
    expect(first.samples).toEqual(second.samples);
    expect(first.samples).toHaveLength(1);
    expect(first.snapshot.generationId).toBe('pin');
    expect(first.snapshot.rows('train')).toEqual(manifest.samples.map(s => s.row));
    expect(second.snapshot.rows('train')[0]).toBe(first.snapshot.rows('train')[0]);
    expect(second.snapshot.rows('train')).toHaveLength(1);
    expect(second.snapshot.shared).toBe(first.snapshot.shared);
    const [standalone] = annotationSnapshots(manifest, 'pin', ['first'], false);
    expect(standalone.snapshot.rows('train')).toEqual([manifest.samples[0].row]);
    expect(standalone.snapshot.shared).not.toBe(first.snapshot.shared);
    expect(() => annotationSnapshots(manifest, 'pin', ['empty'], false)).toThrow('No shared samples');
});

it('checks an unreferenced companion with a consumer that actually references its exercise', () => {
    const later = structuredClone(manifest);
    later.paths[0].consumers = [manifest.paths[0].consumers[1]];
    later.samples.push({...sample('question'), row: {...sample('question').row, target_id: 'other'}});
    later.paths.push({...later.paths[0], consumers: [manifest.paths[0].consumers[0]], bindings: [{index: 2, selections: []}]});
    const [first, second] = annotationSnapshots(later, 'pin', specs, true);
    expect(first.snapshot.rows('train')).toEqual([later.samples[2].row]);
    expect(second.snapshot.rows('train')).toEqual(later.samples.slice(0, 2).map(s => s.row));
});
