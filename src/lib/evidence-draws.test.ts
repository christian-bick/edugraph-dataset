import {Ability, Area, Scope} from 'edugraph-ts';
import {afterEach, describe, expect, it, vi} from 'vitest';
import {replayEvidenceDraws, type LockedDraw} from './evidence-draws.ts';
import type {EvidenceJob} from './evidence-graph.ts';
import {
    computeSampleSeed, type GeneratorCatalogEntry, loadGeneratorCatalog, loadViewCatalog, matchTargets,
    type ViewCatalogEntry
} from './generation.ts';
import {generateModuleSamples, renderMetadata} from './generation-orchestration.ts';
import {random} from './random.ts';

vi.mock('./generation.ts', async importOriginal => ({
    ...await importOriginal<typeof import('./generation.ts')>(), loadGeneratorCatalog: vi.fn(), loadViewCatalog: vi.fn()
}));
afterEach(() => vi.resetAllMocks());

const question: LockedDraw = {
    job: 0, split: 'train', mode: 'question', attempt: 1, fromQuestion: false, associations: []
};
const solution: LockedDraw = {...question, mode: 'solution'};

function setup() {
    const generate = vi.fn((): {data: {value: number}} | null => ({data: {value: random()}}));
    const labels = [Area.Addition, Scope.IntegerNumbers, Scope.NumbersWithoutNegatives,
        Scope.NumbersWithoutZero, Scope.TwoOperands, Scope.SingleDigitLargestOperand];
    const generator = {
        generatorId: 'demo', labels, generalLabels: labels, schema: {},
        generator: {type: 'arithmetic', schema: {}, generate},
        module: {id: 'demo', relativePath: 'demo', absolutePath: '', category: null},
        problemType: 'ArithmeticPairProblem', spec: {generatorId: 'demo', generalLabels: labels}
    } as GeneratorCatalogEntry;
    const view = {
        viewId: 'solve', supportedLabels: [Ability.ProcedureExecution],
        generalLabels: [Ability.ProcedureExecution], schema: {}, problemType: 'ArithmeticPairProblem',
        module: {id: 'solve', relativePath: 'solve', absolutePath: '', category: null},
        spec: {viewId: 'solve', generalLabels: [Ability.ProcedureExecution]}
    } as ViewCatalogEntry;
    vi.mocked(loadGeneratorCatalog).mockResolvedValue([generator]);
    vi.mocked(loadViewCatalog).mockResolvedValue([view]);
    const targets = [
        {id: 'owner', labels: [Area.Addition, Ability.ProcedureExecution]},
        {id: 'linked', labels: [Area.Addition, Ability.ProcedureExecution, Scope.IntegerNumbers]}
    ];
    const jobs: EvidenceJob[] = matchTargets(targets, [generator], [view]).tuples.map(tuple => ({
        tuple,
        pin: {key: tuple.target.id, targetId: tuple.target.id, spec: 'first', isolated: false,
            renderHash: 'hash', validationAttempted: true},
        path: {generator: 'demo', view: 'solve', labels: [...tuple.target.labels], consumers: [],
            samples: [], links: [], issues: [], status: 'missing', rejected: []}
    }));
    return {jobs, generator, generate, view};
}

describe('physical evidence draw replay', () => {
    it('matches fresh generation byte for byte in the original order, including a retry', async () => {
        const {jobs, generator, generate, view} = setup();
        generate.mockReturnValueOnce(null);
        const fresh = generateModuleSamples(generator, new Map([[view.viewId, view]]), [jobs[0].tuple],
            'train', new Map(), new Map());
        expect(fresh.map(sample => sample.attempt)).toEqual([2, 1]);
        generate.mockClear();
        const replay = await replayEvidenceDraws(jobs, [{...question, attempt: 2}, solution], '.');
        expect(replay).toEqual(fresh);
        expect(JSON.stringify(replay.map(s => renderMetadata(s, 'first'))))
            .toBe(JSON.stringify(fresh.map(s => renderMetadata(s, 'first'))));
        expect(generate).toHaveBeenCalledTimes(2);
        expect(loadGeneratorCatalog).toHaveBeenCalledOnce();
        expect(loadViewCatalog).toHaveBeenCalledOnce();
    });

    it('restores a solved question without losing mode-specific self and exhausted-draw links', async () => {
        const {jobs} = setup();
        const [q, s] = await replayEvidenceDraws(jobs, [
            {...question, attempt: 4, associations: [0]}, {...solution, fromQuestion: true, attempt: 4, associations: [1]}
        ], '.');
        expect(s.sampleKey).not.toBe(q.sampleKey);
        expect(s.fileName).not.toBe(q.fileName);
        expect(s.seed).toBe(computeSampleSeed(q.sampleKey, 4));
        expect(s.replay).toEqual(q.replay);
        expect(s.problem).toEqual(q.problem);
        expect([...q.associatedTargetIds]).toEqual(['owner']);
        expect([...s.associatedTargetIds]).toEqual(['linked']);
        expect(s.associatedSelections.get('linked')?.planHash).toBe(jobs[1].tuple.plan.hash);
        expect(s.associatedPlans.get('linked')).toEqual(jobs[1].tuple.plan);
    });

    it('skips empty work and rejects missing implementations and invalid references', async () => {
        expect(await replayEvidenceDraws([], [], '.')).toEqual([]);
        expect(loadGeneratorCatalog).not.toHaveBeenCalled();
        const {jobs} = setup();
        vi.mocked(loadViewCatalog).mockResolvedValueOnce([]);
        await expect(replayEvidenceDraws(jobs, [question], '.')).rejects.toThrow('Missing replay implementation');
        vi.mocked(loadGeneratorCatalog).mockResolvedValueOnce([]);
        await expect(replayEvidenceDraws(jobs, [question], '.')).rejects.toThrow('Missing replay implementation');
        await expect(replayEvidenceDraws([], [question], '.')).rejects.toThrow('Unknown replay job');
        await expect(replayEvidenceDraws(jobs, [{...question, associations: [1, 1]}], '.'))
            .rejects.toThrow('Invalid replay association');
    });

    it('rejects stale associated plans and null attempts instead of silently resampling', async () => {
        const {jobs, generate} = setup();
        generate.mockReturnValueOnce(null);
        await expect(replayEvidenceDraws(jobs, [question], '.')).rejects.toThrow('Locked attempt 1');
        expect(generate).toHaveBeenCalledOnce();
        jobs[1].tuple.plan = jobs[0].tuple.plan;
        await expect(replayEvidenceDraws(jobs, [{...question, associations: [1]}], '.'))
            .rejects.toThrow('identity mismatch');
    });
});
