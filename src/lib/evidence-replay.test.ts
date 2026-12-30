import {Ability, Area} from 'edugraph-ts/generated';
import {beforeEach, describe, expect, it, vi} from 'vitest';
import {planCompatibility, sampleGenerationPlan} from './compatibility.ts';
import {digestContent} from './content-identity.ts';
import {loadEvidenceCatalog} from './evidence-catalog.ts';
import {evidenceKey} from './evidence-graph.ts';
import {type EvidenceManifest, type PoolSample} from './evidence-manifest.ts';
import {currentEvidence} from './evidence-pool.ts';
import {resolveEvidenceReplay} from './evidence-replay.ts';
import {assertEvidencePin} from './evidence-store.ts';
import {computeSampleKey, computeSampleSeed, type SampleMode} from './generation.ts';
import {CANONICAL_RENDERER_ID} from './render-environment.ts';

vi.mock('./evidence-store.ts', () => ({assertEvidencePin: vi.fn(), evidenceRoot: (root: string) => root}));
vi.mock('./evidence-catalog.ts', () => ({loadEvidenceCatalog: vi.fn()}));
vi.mock('./evidence-pool.ts', () => ({currentEvidence: vi.fn()}));

const labels = [Area.Addition, Ability.ProcedureExecution].sort();
const physicalId = 'permutation-' + 'b'.repeat(64);
const pair = {generatorId: 'math', viewId: 'solve'};
const key = (targetId: string, mode: SampleMode = 'question') =>
    computeSampleKey({...pair, targetId, mode, split: 'train', instanceIdx: 0});

function plan(targetId: string) {
    const result = planCompatibility({identity: {...pair, targetId}, inputHash: 'inputs',
        targetLabels: labels, generatorLabels: labels, viewLabels: [], fields: []});
    if (!result.supported) throw new Error(result.reason);
    return result.plan;
}

function sample(id: string): PoolSample {
    const generation = plan(id);
    const sampleKey = key(id);
    return {image: digestContent(id), split: 'train', qaKey: 'current-key', row: {
        spec: 'shared', target_id: id, generator: 'math', view: 'solve', instance: 0, mode: 'question',
        sample_key: sampleKey, file_name: 'math/image.png', content_fingerprint: 'example', task_fingerprint: 'task',
        generation_plan: generation, generation_plan_hash: generation.hash,
        generation_replay: {version: 1, sampleKey, attempt: 7, seed: computeSampleSeed(sampleKey, 7),
            selection: sampleGenerationPlan(generation, () => 0)}
    }};
}

describe('shared sample replay', () => {
    let manifest: EvidenceManifest;
    const replay = (targetId: string, mode?: SampleMode) => resolveEvidenceReplay('.', 'preview', key(targetId, mode));

    beforeEach(() => {
        vi.resetAllMocks();
        const logical = plan('representative');
        const targets = ['representative', 'alias'].map(id => ({id, labels}));
        vi.mocked(loadEvidenceCatalog).mockResolvedValue([{spec: 'preview', isolated: true, unionOrder: 100,
            targets, tuples: [{...pair, target: targets[0], plan: logical}]}]);
        manifest = {
            schema: 1, renderer: CANONICAL_RENDERER_ID, sources: {}, specs: ['preview', 'other'], historical: [],
            samples: [sample(physicalId), sample('hidden')], paths: [{
                key: evidenceKey({labels, generator: 'math', view: 'solve'}),
                spec: 'shared', targetId: physicalId, renderHash: 'inputs', isolated: true, validationAttempted: true,
                consumers: [{spec: 'preview', dimension: 'content', ids: ['representative', 'alias', 'retired'], plan: logical.hash}],
                bindings: [{index: 0, selections: [sampleGenerationPlan(logical, () => 0)]}]
            }]
        };
        vi.mocked(currentEvidence).mockReturnValue({id: 'pin', manifest});
    });

    it('refuses to resolve a sample without an active shared pointer', async () => {
        vi.mocked(currentEvidence).mockImplementationOnce(() => { throw new Error('Missing evidence'); });
        await expect(replay('alias')).rejects.toThrow('Missing evidence');
        expect(loadEvidenceCatalog).not.toHaveBeenCalled();
    });

    it.each([physicalId, 'representative', 'alias'])('resolves %s to the pinned draw and QA key', async id => {
        expect(await replay(id)).toEqual({sample: manifest.samples[0], physicalTarget: {id: physicalId, labels}});
        expect(loadEvidenceCatalog).toHaveBeenCalledWith(['preview']);
    });

    it('rejects a pointer change while resolving a curriculum alias', async () => {
        vi.mocked(assertEvidencePin).mockImplementationOnce(() => { throw new Error('pin changed'); });
        await expect(replay('alias')).rejects.toThrow('pin changed');
        expect(assertEvidencePin).toHaveBeenCalledWith('.', 'pin');
    });

    it('uses the selected consumer receipt and physical index after excluding another consumer', async () => {
        const [path] = manifest.paths;
        const [binding] = path.bindings;
        path.consumers.unshift({spec: 'other', dimension: 'content', ids: ['other-id'], plan: 'other'});
        const receipt = binding.selections[0];
        binding.selections.unshift({...receipt, variantHash: 'unrelated'});
        binding.index = 1;
        expect((await replay('alias')).sample).toBe(manifest.samples[1]);
        binding.selections.reverse();
        await expect(replay('alias')).rejects.toThrow('Invalid shared replay binding');
    });

    it('rejects foreign, retired, unbound, mode-mismatched, and stale requests', async () => {
        await expect(resolveEvidenceReplay('.', 'missing', key(physicalId))).rejects.toThrow('No shared snapshot');
        await expect(replay('hidden')).rejects.toThrow('No current shared binding');
        await expect(replay('retired')).rejects.toThrow('No current shared binding');
        await expect(replay('alias', 'solution')).rejects.toThrow('No current shared binding');
        manifest.paths[0].consumers[0].plan = 'changed';
        await expect(replay(physicalId)).rejects.toThrow('No current shared binding');
        manifest.paths[0].consumers[0].spec = 'other';
        await expect(replay(physicalId)).rejects.toThrow('No current shared binding');
    });

    it('rejects invalid receipts and disambiguates a historical link by exact physical key', async () => {
        const bindings = manifest.paths[0].bindings;
        bindings.push({...bindings[0], index: 1});
        await expect(replay('alias')).rejects.toThrow('Ambiguous shared binding');
        expect((await replay('hidden')).sample).toBe(manifest.samples[1]);
        bindings[0].selections = [];
        await expect(replay(physicalId)).rejects.toThrow('Invalid shared replay binding');
    });
});
