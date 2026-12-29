import {Ability, Area} from 'edugraph-ts/generated';
import {beforeEach, describe, expect, it, vi} from 'vitest';
import {buildGenerationGraph} from './dataset-manifest.ts';
import {createDependencyGraphSnapshot} from './dependency-planner.ts';
import type {EvidenceSpec} from './evidence-catalog.ts';
import {evidenceKey, planEvidenceJobs, renderDependencies} from './evidence-graph.ts';
import {matchTargets, modulePairKey} from './matching.ts';
import {loadGeneratorModelCatalog, loadViewModelCatalog} from './model-catalog.ts';
import {planSharedEvidence, type EvidenceSample} from './shared-evidence.ts';

vi.mock('./dataset-manifest.ts', () => ({buildGenerationGraph: vi.fn()}));
vi.mock('./model-catalog.ts', () => ({
    loadGeneratorModelCatalog: vi.fn(),
    loadViewModelCatalog: vi.fn()
}));

const generator = {generatorId: 'add', labels: [Area.Addition], problemType: 'ArithmeticPairProblem'};
const view = {viewId: 'solve', supportedLabels: [Ability.ProcedureExecution],
    problemType: 'ArithmeticPairProblem', acceptedProblemTypes: ['ArithmeticPairProblem']};

function spec(name: string, isolated = false): EvidenceSpec {
    const target = {id: name + '-id', labels: [Area.Addition, Ability.ProcedureExecution].sort()};
    return {spec: name, isolated, unionOrder: 100, targets: [target], tuples: matchTargets([target], [generator], [view]).tuples};
}

function graph(source = 'first', match = 'authored') {
    return createDependencyGraphSnapshot([
        {id: 'implementation', kind: 'source-file', input_hash: source, dependencies: []},
        {id: 'view', kind: 'view-module', input_hash: 'view', dependencies: ['implementation']},
        {id: 'generator', kind: 'generator-module', input_hash: 'gen', dependencies: ['implementation']},
        {id: 'tuple', kind: 'match-tuple', input_hash: match, dependencies: []},
        {id: 'checklist', kind: 'validation-policy', input_hash: 'review', dependencies: []},
        {id: 'pair:' + modulePairKey(generator.generatorId, view.viewId), kind: 'generation-pair', input_hash: 'renderer',
            dependencies: ['tuple', 'view', 'generator']}
    ]);
}

function mockImplementationCatalog(labels = generator.labels) {
    vi.mocked(loadGeneratorModelCatalog).mockResolvedValue([{...generator, labels}] as Awaited<ReturnType<typeof loadGeneratorModelCatalog>>);
}

describe('evidence graph', () => {
    beforeEach(() => {
        vi.resetAllMocks();
        vi.mocked(loadViewModelCatalog).mockResolvedValue([view] as unknown as Awaited<ReturnType<typeof loadViewModelCatalog>>);
        mockImplementationCatalog();
        vi.mocked(buildGenerationGraph).mockReturnValue(graph());
    });

    it('keys full label sets by path independently of order, duplicates and ID suffixes', () => {
        const input = {labels: ['a', 'b'], generator: 'g', view: 'v'};
        expect(evidenceKey(input)).toBe(evidenceKey({...input, labels: ['b', 'a', 'a']}));
        expect(evidenceKey(input)).not.toBe(evidenceKey({...input, labels: ['a']}));
        expect(evidenceKey(input)).not.toBe(evidenceKey({...input, view: 'other'}));
        expect(evidenceKey(input)).not.toBe(evidenceKey({...input, generator: 'other'}));
    });

    it('tracks transitive rendering inputs and the specific match independently of sibling edges or QA', () => {
        const tuple = spec('first').tuples[0];
        const hash = renderDependencies(graph())(tuple);
        const changed = graph('first', 'another-consumer');
        changed.nodes.checklist.input_hash = 'other-review';
        expect(renderDependencies(changed)(tuple)).toBe(hash);
        expect(renderDependencies(graph('new-code'))(tuple)).not.toBe(hash);
        expect(renderDependencies(graph())({...tuple, plan: {...tuple.plan, inputHash: 'new-source'}})).not.toBe(hash);
        expect(renderDependencies(graph())(spec('different').tuples[0])).not.toBe(hash);
    });

    it('chooses a curriculum-independent physical ID for new work and matches each unique path once', async () => {
        const first = spec('a');
        const other = spec('b', true);
        const [job] = await planEvidenceJobs('.', [first, other], []);
        expect(job.pin).toMatchObject({spec: 'shared', targetId: expect.stringMatching(/^permutation-[0-9a-f]{64}$/),
            isolated: false, validationAttempted: false});
        expect(job.path.consumers.map(c => c.spec)).toEqual(['a', 'b']);
        expect(job.tuple.plan.identity.targetId).toBe(job.pin.targetId);
        const [inputs] = vi.mocked(buildGenerationGraph).mock.calls[0];
        expect(inputs.tuples).toHaveLength(1);
        expect(inputs).not.toHaveProperty('datasetDir');
        expect(inputs).not.toHaveProperty('datasetSnapshot');
        expect(job.pin.renderHash).toBe(renderDependencies(graph())(job.tuple));
        const [reversed] = await planEvidenceJobs('.', [other, first], []);
        expect(reversed.pin).toEqual(job.pin);
        const [repeated] = await planEvidenceJobs('.', [first], [{...job.pin, validationAttempted: true}]);
        expect(repeated.pin).toEqual({...job.pin, validationAttempted: true});
    });

    it.each(['samples', 'links'] as const)('pins historic %s after the originating curriculum retires', async origin => {
        const previous = spec('old');
        const consumer = spec('consumer');
        const bootstrap = planSharedEvidence([previous], []).paths;
        bootstrap[0][origin].push({row: {spec: 'old'}} as EvidenceSample);
        const [initial] = await planEvidenceJobs('.', [previous, consumer], [], bootstrap);
        expect(initial.pin).toMatchObject({spec: 'old', targetId: 'old-id', validationAttempted: true});
        const [pinned] = await planEvidenceJobs('.', [consumer], [initial.pin]);
        expect(pinned.pin).toEqual(initial.pin);
        expect(pinned.tuple.plan).toEqual(initial.tuple.plan);
        expect(pinned.path.consumers.map(c => c.spec)).toEqual(['consumer']);
    });

    it('keeps isolated historical owners out of a production request', async () => {
        const preview = spec('preview', true);
        const bootstrap = planSharedEvidence([preview], []).paths;
        bootstrap[0].samples.push({row: {spec: 'preview'}} as EvidenceSample);
        const [candidate] = await planEvidenceJobs('.', [preview], [], bootstrap);
        expect(candidate.pin).toMatchObject({spec: 'preview', isolated: true});
        expect((await planEvidenceJobs('.', [preview], [candidate.pin]))[0].pin).toEqual(candidate.pin);
        const [production] = await planEvidenceJobs('.', [spec('live'), preview], [candidate.pin]);
        expect(production.pin).toMatchObject({spec: 'shared', isolated: false, validationAttempted: false});
        const [promoted] = await planEvidenceJobs('.', [{...preview, isolated: false}], [candidate.pin]);
        expect(promoted.pin).toEqual({...candidate.pin, isolated: false});
        const [newWork] = await planEvidenceJobs('.', [preview], []);
        const [eligible] = await planEvidenceJobs('.', [{...preview, isolated: false}], [{...newWork.pin, validationAttempted: true}]);
        expect(eligible.pin).toEqual({...newWork.pin, isolated: false, validationAttempted: true});
    });

    it('rejects unmatched requests and stale physical or dependency matches before rendering', async () => {
        const entry = spec('current');
        await expect(planEvidenceJobs('.', [{...entry, tuples: []}], [])).rejects.toThrow('Unmatched active requests');
        mockImplementationCatalog([]);
        await expect(planEvidenceJobs('.', [entry], [])).rejects.toThrow('Physical target no longer matches');
        const bootstrap = planSharedEvidence([entry], []).paths;
        bootstrap[0].samples.push({row: {spec: 'current'}} as EvidenceSample);
        await expect(planEvidenceJobs('.', [entry], [], bootstrap)).rejects.toThrow('Cannot resolve generation dependencies');
    });
});
