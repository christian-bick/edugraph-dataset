import {Ability, Area} from 'edugraph-ts/generated';
import {beforeEach, describe, expect, it, vi} from 'vitest';
import {loadEvidenceCatalog} from './evidence-catalog.ts';
import {loadGeneratorModelCatalog, loadViewModelCatalog} from './model-catalog.ts';
import {listUnionSpecs, loadSpecMetadata, loadTargets} from './spec-catalog.ts';

vi.mock('./spec-catalog.ts', () => ({
    listSpecModules: () => ['alpha', 'beta', 'later', 'preview'],
    listUnionSpecs: vi.fn(async () => ['alpha', 'beta', 'later']),
    loadSpecMetadata: vi.fn(async (spec: string) => ({
        isolated: spec === 'preview',
        unionOrder: spec === 'preview' ? 1 : spec === 'later' ? 200 : 100
    })),
    loadSpecEquivalences: async () => [],
    loadTargets: vi.fn(async () => [
        {id: 'first~1', labels: [Ability.ProcedureExecution, Area.Addition, Area.Addition]},
        {id: 'first~2', labels: [Ability.ProcedureExecution, Area.Subtraction]},
        {id: 'alias~1', labels: [Area.Addition, Ability.ProcedureExecution]}
    ])
}));

vi.mock('./model-catalog.ts', () => ({
    loadGeneratorModelCatalog: vi.fn(async () => [{
        generatorId: 'addition', labels: [Area.Addition], problemType: 'ArithmeticPairProblem'
    }]),
    loadViewModelCatalog: vi.fn(async () => [{
        viewId: 'execute', supportedLabels: [Ability.ProcedureExecution],
        problemType: 'ArithmeticPairProblem', acceptedProblemTypes: ['ArithmeticPairProblem']
    }])
}));

describe('shared evidence catalog', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('matches the default union once per local representative and preserves every active request', async () => {
        const catalog = await loadEvidenceCatalog();
        expect(catalog.map(entry => entry.spec)).toEqual(['alpha', 'beta', 'later']);
        expect(loadGeneratorModelCatalog).toHaveBeenCalledTimes(1);
        expect(loadViewModelCatalog).toHaveBeenCalledTimes(1);
        for (const {targets, tuples} of catalog) {
            expect(targets.map(target => target.id)).toEqual(['first~1', 'first~2', 'alias~1']);
            expect(targets[0].labels).toEqual([Area.Addition, Ability.ProcedureExecution].sort());
            expect(targets[2].labels).toEqual(targets[0].labels);
            expect(tuples).toMatchObject([{
                target: targets[0], generatorId: 'addition', viewId: 'execute',
                plan: {identity: {targetId: 'first~1'}}
            }]);
        }
    });

    it('keeps isolated previews last even with higher priority and orders ties by name', async () => {
        const names = Object.freeze(['preview', 'later', 'beta', 'alpha']);
        const catalog = await loadEvidenceCatalog(names);
        expect(catalog.map(entry => entry.spec)).toEqual(['alpha', 'beta', 'later', 'preview']);
        expect(catalog.at(-1)).toMatchObject({isolated: true, unionOrder: 1});
        expect(listUnionSpecs).not.toHaveBeenCalled();
        expect(await loadEvidenceCatalog(['preview'])).toEqual(catalog.slice(-1));
    });

    it('rejects invalid selections before resolving module paths', async () => {
        vi.mocked(listUnionSpecs).mockResolvedValueOnce([]);
        await expect(loadEvidenceCatalog()).rejects.toThrow('Select at least one evidence spec.');
        for (const names of [[], [''], ['missing'], ['../alpha'], ['alpha', 'alpha']]) {
            await expect(loadEvidenceCatalog(names)).rejects.toThrow('evidence spec');
        }
        expect(loadSpecMetadata).not.toHaveBeenCalled();
        expect(loadTargets).not.toHaveBeenCalled();
    });

    it('propagates the local validator error before matching', async () => {
        const invalid = {id: 'duplicate', labels: [Area.Addition, Ability.ProcedureExecution]};
        vi.mocked(loadTargets).mockResolvedValueOnce([invalid, invalid]);
        await expect(loadEvidenceCatalog(['beta'])).rejects.toThrow(/"beta".*\n.*Duplicate target ID/);
        expect(loadGeneratorModelCatalog).not.toHaveBeenCalled();
    });
});
