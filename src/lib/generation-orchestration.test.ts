import {describe, expect, it, vi} from 'vitest';
import {Ability, Area, Scope} from 'edugraph-ts';
import {generateModuleSamples, renderMetadata} from './generation-orchestration.ts';
import {ResolvedLabelContractError} from './label-contracts.ts';
import type {GeneratorCatalogEntry, ViewCatalogEntry} from './generation.ts';
import {buildCompatibleModulePairIndex, buildDependencyMatchingIndex, matchTargets, restorePersistedMatchTuples} from './matching.ts';
import {createDependencyGraphSnapshot} from './dependency-planner.ts';
import {CompatibilityContractError} from './compatibility.ts';
import {LabelDependencyCoverageError} from './label-dependency-coverage.ts';
import {InferredLabelContractError} from './inferred-labels.ts';

const fixtureLabels = [Area.Addition, Scope.IntegerNumbers, Scope.VisualNumbers, Scope.NumbersWithoutNegatives,
    Scope.NumbersWithoutZero, Scope.NumbersSmaller10, Scope.TwoOperands, Scope.SingleDigitSmallestOperand, Scope.SingleDigitLargestOperand];

function fixture(targets: readonly {id: string; labels: string[]}[],
    generate: () => {data: {value: number}}) {
    const generator = {
        type: 'arithmetic', schema: {}, generate
    } as GeneratorCatalogEntry['generator'];
    const entry = {generatorId: 'demo', generator, schema: {}, generalLabels: fixtureLabels, labels: fixtureLabels,
        module: {id: 'demo', relativePath: 'demo', absolutePath: '', category: null},
        problemType: 'ArithmeticPairProblem', spec: {generatorId: 'demo', generalLabels: fixtureLabels}} as GeneratorCatalogEntry;
    const view = {viewId: 'demo-view', generalLabels: [Ability.ProcedureExecution], schema: {},
        module: {id: 'demo-view', relativePath: 'demo-view', absolutePath: '', category: null},
        supportedLabels: [Ability.ProcedureExecution], problemType: 'ArithmeticPairProblem',
        spec: {viewId: 'demo-view', generalLabels: [Ability.ProcedureExecution]}} as ViewCatalogEntry;
    const tuples = matchTargets([...targets], [entry], [view]).tuples;
    const run = () => generateModuleSamples(entry, new Map([[view.viewId, view]]), tuples,
        'train', new Map(), new Map());
    return {entry, view, run};
}

describe('module sample orchestration', () => {
    it('retries reserved draws for both modes without changing normal allocation', () => {
        let value = 0;
        const {entry, view} = fixture([], () => ({data: {value: ++value}}));
        const tuples = matchTargets([{id: 'target', labels: [Area.Addition]}], [entry], [view]).tuples;
        const reserved = vi.fn(() => value % 2 === 1);
        const samples = generateModuleSamples(entry, new Map([[view.viewId, view]]), tuples,
            'train', new Map(), new Map(), undefined, undefined, reserved);
        expect(reserved).toHaveBeenCalledTimes(4);
        expect(samples.map(s => s.attempt)).toEqual([2, 2]);
        expect(samples.map(s => s.problem.data)).toEqual([{value: 2}, {value: 4}]);
    });

    it('threads both catalog specs into finalized annotations and prepared views without promoting them into matching', () => {
        const base = fixture([], () => ({data: {value: 1}}));
        let count = 0;
        const generatorLabels = [Area.Addition, Scope.Base10, Scope.NumbersWithoutZero, Scope.NumbersWithoutNegatives,
            Scope.NumbersSmaller10, Scope.TwoOperands, Scope.SingleDigitSmallestOperand, Scope.SingleDigitLargestOperand];
        const entry: GeneratorCatalogEntry = {...base.entry, generalLabels: generatorLabels, labels: generatorLabels,
            generator: {type: 'arithmetic', schema: {}, generate: () => {
                const num1 = ++count; return {data: {operation: 'addition', num1, num2: 3, answer: num1 + 3}};
            }}, spec: {generatorId: base.entry.generatorId, generalLabels: generatorLabels, inferredLabels: [{
                produces: [Scope.IntegerNumbers], infer: () => [Scope.IntegerNumbers]
            }]}};
        const view: ViewCatalogEntry = {...base.view, spec: {...base.view.spec, inferredLabels: [{
            produces: [Scope.ArabicNumerals], infer: () => [Scope.ArabicNumerals]
        }]}};
        const target = {id: 'inferred', labels: [Area.Addition, Ability.ProcedureExecution]};
        expect(matchTargets([{...target, labels: [...target.labels, Scope.IntegerNumbers]}], [entry], [view]).tuples).toEqual([]);
        const tuples = matchTargets([target], [entry], [view]).tuples;
        const samples = generateModuleSamples(entry, new Map([[view.viewId, view]]), tuples, 'train', new Map(), new Map());
        expect(samples).toHaveLength(2);
        for (const sample of samples) {
            expect(sample.problem.labels).toEqual([...generatorLabels, Ability.ProcedureExecution,
                Scope.IntegerNumbers, Scope.ArabicNumerals].sort());
            expect(sample.preparedView.labels).toEqual([Scope.ArabicNumerals]);
        }
        expect(count).toBe(2);
    });

    it('does not retry or reach solution fallback after a view inference contract fails', () => {
        const generate = vi.fn(() => ({data: {value: 1}}));
        const base = fixture([], generate);
        const infer = vi.fn(() => ['undeclared']);
        const view = {...base.view, spec: {...base.view.spec, inferredLabels: [{produces: [Scope.ArabicNumerals], infer}]}};
        const tuples = matchTargets([{id: 'broken-inference', labels: [Area.Addition]}], [base.entry], [view]).tuples;
        expect(() => generateModuleSamples(base.entry, new Map([[view.viewId, view]]), tuples,
            'train', new Map(), new Map())).toThrow(InferredLabelContractError);
        expect(generate).not.toHaveBeenCalled();
        expect(infer).toHaveBeenCalledOnce();
    });

    it('fails an unreviewed producer annotation omission before retries, solution fallback or duplicate reuse', () => {
        const base = fixture([], () => ({data: {value: 1}}));
        const generate = vi.fn(() => ({data: {operation: 'addition', num1: 2, num2: 3, answer: 5}}));
        const labels = [Area.Addition, Scope.IntegerNumbers, Scope.NumbersWithoutZero,
            Scope.NumbersWithoutNegatives, Scope.NumbersSmaller10, Scope.TwoOperands, Scope.SingleDigitSmallestOperand, Scope.SingleDigitLargestOperand];
        const entry = {...base.entry, generalLabels: labels, labels,
            generator: {type: 'arithmetic', schema: {}, generate}, spec: {generatorId: base.entry.generatorId, generalLabels: labels}} as GeneratorCatalogEntry;
        const viewLabels = [Ability.ProcedureExecution, Scope.ArabicNumerals, Scope.BaseTenBlocks];
        const view = {...base.view, generalLabels: viewLabels, supportedLabels: viewLabels,
            spec: {viewId: base.view.viewId, generalLabels: viewLabels}} as ViewCatalogEntry;
        const tuples = matchTargets([{id: 'missing-base', labels: [Area.Addition, Ability.ProcedureExecution]}], [entry], [view]).tuples;
        expect(() => generateModuleSamples(entry, new Map([[view.viewId, view]]), tuples,
            'train', new Map(), new Map())).toThrow(LabelDependencyCoverageError);
        expect(generate).toHaveBeenCalledTimes(1);
    });

    it('rejects an arithmetic producer with no numeric or operand annotations before retrying', () => {
        const generate = vi.fn(() => ({data: {value: 1}}));
        const base = fixture([], generate);
        const entry = {...base.entry, generalLabels: [Area.Addition], labels: [Area.Addition],
            spec: {generatorId: 'demo', generalLabels: [Area.Addition]}};
        const tuples = matchTargets([{id: 'missing-all', labels: [Area.Addition]}], [entry], [base.view]).tuples;
        expect(() => generateModuleSamples(entry, new Map([[base.view.viewId, base.view]]), tuples,
            'train', new Map(), new Map())).toThrow('LD-OPERANDS-01/operandCount');
        expect(generate).toHaveBeenCalledOnce();
    });

    it('rejects stale matched capabilities before invoking generation', () => {
        const generate = vi.fn(() => ({data: {value: 1}}));
        const {entry, run} = fixture([{id: 'question', labels: [Area.Addition]}], generate);
        entry.generalLabels = [];
        expect(run).toThrow(CompatibilityContractError);
        expect(generate).not.toHaveBeenCalled();
    });

    it('does not treat a solution claim failure as a fallback-eligible generator error', () => {
        let draws = 0;
        const sample = fixture([{id: 'solution', labels: [Area.Addition]}], () => {
            if (++draws === 2) throw new ResolvedLabelContractError('Claim failure');
            return {data: {value: draws}};
        });
        expect(sample.run).toThrow(ResolvedLabelContractError);
        expect(draws).toBe(2);
    });

    it('links a duplicate target only to a sample whose resolved labels cover it', () => {
        const warning = vi.spyOn(console, 'warn').mockImplementation(() => {});
        try {
            const {run} = fixture([
                {id: 'first', labels: [Area.Addition, Ability.ProcedureExecution]},
                {id: 'second', labels: [Area.Addition, Ability.ProcedureExecution]}
            ], () => ({data: {value: 1}}));
            const samples = run();
            expect(samples).toHaveLength(2);
            expect(samples[0].associatedTargetIds.has('second')).toBe(true);
            expect(samples[0].problem.labels).toEqual([...fixtureLabels, Ability.ProcedureExecution].sort());
            expect(samples[0].associatedSelections.get('second')?.planHash)
                .toBe(samples[0].associatedPlans.get('second')?.hash);
            expect(renderMetadata(samples[0], 'shared')).toMatchObject({
                spec: 'shared', sample_key: samples[0].sampleKey, target_id: 'first', mode: 'question',
                file_name: samples[0].fileName, labels: expect.arrayContaining(['ProcedureExecution', 'Addition']),
                generation_plan: samples[0].plan, generation_replay: samples[0].replay,
                target_associations: [{spec: 'shared', target_id: 'second',
                    selection: samples[0].associatedSelections.get('second')}]
            });
            expect(samples[1].replay.sampleKey).toBe(samples[0].sampleKey);
            expect(samples[1].preparedView).toEqual(samples[0].preparedView);
        } finally {
            warning.mockRestore();
        }
    });

    it('preserves primary samples, fallback replay and duplicate associations after persisted restoration', () => {
        const targets = [
            {id: 'z-primary', labels: [Area.Addition, Ability.ProcedureExecution]},
            {id: 'a-associated', labels: [Area.Addition, Ability.ProcedureExecution]}
        ];
        const {entry, view} = fixture(targets, () => ({data: {value: 1}}));
        const tuples = matchTargets(targets, [entry], [view]).tuples;
        const index = JSON.parse(JSON.stringify(createDependencyGraphSnapshot([], undefined,
            buildDependencyMatchingIndex(targets, tuples)))).matching_index;
        const restored = restorePersistedMatchTuples(targets,
            buildCompatibleModulePairIndex([entry], [view]), index);
        const warning = vi.spyOn(console, 'warn').mockImplementation(() => {});
        try {
            const generate = (input: typeof tuples) => generateModuleSamples(entry,
                new Map([[view.viewId, view]]), input, 'train', new Map(), new Map());
            const fresh = generate(tuples);
            expect(fresh).toHaveLength(2);
            expect(fresh[0].identity.targetId).toBe('z-primary');
            expect(fresh[0].associatedTargetIds).toEqual(new Set(['a-associated']));
            expect(fresh[0].associatedPlans.size).toBe(1);
            expect(fresh[0].associatedSelections.size).toBe(1);
            expect(fresh[1].replay.sampleKey).toBe(fresh[0].sampleKey);
            expect(generate(restored)).toEqual(fresh);
        } finally {
            warning.mockRestore();
        }
    });

    it('reuses a question draw for the solution without changing its labels, origin or payload', () => {
        const base = fixture([], () => ({data: {value: 1}}));
        const entry: GeneratorCatalogEntry = {...base.entry, generatorId: 'arithmetic-ops-pairs',
            generator: {type: 'arithmetic', schema: {}, generate: () => ({data: {
                num1: 0, num2: 3, operation: 'multiplication', answer: 0
            }})}, generalLabels: [Area.Multiplication, Scope.IntegerNumbers, Scope.NumbersWithZero, Scope.Base10, Scope.NumbersSmaller5,
                Scope.NumbersWithoutNegatives, Scope.TwoOperands, Scope.SingleDigitLargestOperand, Scope.SingleDigitSmallestOperand],
            labels: [Area.Multiplication, Scope.IntegerNumbers, Scope.NumbersWithZero, Scope.Base10, Scope.NumbersSmaller5,
                Scope.NumbersWithoutNegatives, Scope.TwoOperands, Scope.SingleDigitLargestOperand, Scope.SingleDigitSmallestOperand],
            spec: {generatorId: 'arithmetic-ops-pairs', generalLabels: [Area.Multiplication, Scope.IntegerNumbers,
                Scope.NumbersWithZero, Scope.Base10, Scope.NumbersSmaller5, Scope.NumbersWithoutNegatives, Scope.TwoOperands,
                Scope.SingleDigitLargestOperand, Scope.SingleDigitSmallestOperand]}};
        const view: ViewCatalogEntry = {...base.view, viewId: 'operations-boxes-inversion',
            generalLabels: [Ability.ProcedureInversion, Scope.ArabicNumerals], supportedLabels: [Ability.ProcedureInversion, Scope.ArabicNumerals],
            spec: {viewId: 'operations-boxes-inversion', generalLabels: [Ability.ProcedureInversion, Scope.ArabicNumerals]}};
        const targets = [{id: 'zero-inversion', labels: [Area.Multiplication, Ability.ProcedureInversion]}];
        const tuples = matchTargets(targets, [entry], [view]).tuples;
        const samples = generateModuleSamples(entry, new Map([[view.viewId, view]]), tuples, 'train', new Map(), new Map());
        expect(samples).toHaveLength(2);
        const [question, solution] = samples;
        expect(question.problem.labels).toContain(Scope.SingleDigitSmallestOperand);
        expect(solution.problem.labels).toEqual(question.problem.labels);
        expect(solution.problem.labels).toContain(Scope.SingleDigitLargestOperand);
        expect(question.problem.labels).toEqual([...entry.generalLabels, ...view.generalLabels].sort());
        expect(solution.problem.data).toEqual(question.problem.data);
        expect(solution.contentFingerprint).toBe(question.contentFingerprint);
        expect(solution.taskFingerprint).toBe(question.taskFingerprint);
        expect(solution.replay.sampleKey).toBe(question.sampleKey);
        expect(solution.seed).toBe(question.seed);
        expect(solution.preparedView).toEqual(question.preparedView);
    });
});
