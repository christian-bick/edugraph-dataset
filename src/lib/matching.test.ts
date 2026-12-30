import {requireTargetLabels, rejectTargetLabels} from './compatibility.ts';
import {describe, expect, it, vi} from 'vitest';
import {Ability, Area, Scope} from 'edugraph-ts';
import {
    buildCompatibleModulePairIndex,
    buildDependencyMatchingIndex,
    generatorCapabilityInputHash,
    matchTargets,
    matchTarget,
    matchingPolicyInputHash,
    diagnoseTargetMatches,
    findTargetsWithoutMatch,
    restorePersistedMatchTuple,
    restorePersistedMatchTuples,
    subsetCompatibleModulePairIndex,
    generatorMatchingOntologyLabels,
    viewMatchingOntologyLabels,
    matchesTarget,
    targetCapabilityInputHash,
    viewCapabilityInputHash,
    type GeneratorMatchInfo,
    type ViewMatchInfo
} from './matching.ts';
import {createDependencyGraphSnapshot} from './dependency-planner.ts';
import {digestIdentity} from './content-identity.ts';
import {createWorkCounters} from './work-counters.ts';
import type {CompetencyTarget} from '../types/ml-engine.ts';
import {hasLabel, selectExactLabelMap} from './resolvers.ts';
import {withLabelChoices} from '../types/schema.ts';
import {MeasurementDataGeneratorSchema, spec as measurementGeneratorSpec} from '../generators/statistics/measurement-data/spec.ts';
import {MeasurementLinePlotViewSchema, spec as measurementViewSpec} from '../visuals/views/data/measurement-line-plot/spec.ts';
import {extractSchemaLabels} from './utils.ts';

const targets = (): CompetencyTarget[] => [
    {
        id: 'execution',
        labels: [Area.Addition, Ability.ProcedureExecution]
    },
    {
        id: 'formalization',
        labels: [Area.Addition, Ability.Formalization]
    }
];

const generators = (): GeneratorMatchInfo[] => [{
    generatorId: 'addition',
    labels: [Area.Addition],
    problemType: 'ArithmeticPairProblem'
}];

const views = (): ViewMatchInfo[] => [
    {
        viewId: 'execution-view',
        supportedLabels: [Ability.ProcedureExecution],
        problemType: 'ArithmeticPairProblem'
    },
    {
        viewId: 'formalization-view',
        supportedLabels: [Ability.Formalization],
        problemType: 'ArithmeticPairProblem'
    }
];

describe('required target labels', () => {
    it('selects a view only when the target requests its required Ability', () => {
        const view: ViewMatchInfo = {
            viewId: 'written-method', problemType: 'ArithmeticPairProblem',
            supportedLabels: [Ability.ProcedureUnderstanding, Ability.Formalization],
            compatibility: [requireTargetLabels('formalization-request', [Ability.Formalization])]
        };
        expect(matchesTarget(
            [Area.Addition, Ability.ProcedureUnderstanding],
            generators()[0]!,
            view
        )).toEqual({
            matched: false,
            reason: 'missing-required-label',
            label: Ability.Formalization
        });
        expect(matchesTarget(
            [Area.Addition, Ability.ProcedureUnderstanding, Ability.Formalization],
            generators()[0]!,
            view
        )).toEqual({matched: true});
    });

    it('accepts a target specialization of a required capability', () => {
        const view: ViewMatchInfo = {
            viewId: 'bounded-view', problemType: 'ArithmeticPairProblem',
            supportedLabels: [Ability.ProcedureExecution, Scope.NumbersSmaller10],
            compatibility: [requireTargetLabels('numeric-range-request', [Scope.NumericRange])]
        };
        expect(matchesTarget(
            [Area.Addition, Ability.ProcedureExecution, Scope.NumbersSmaller10],
            generators()[0]!,
            view
        )).toEqual({matched: true});
    });
});

describe('capability inheritance', () => {
    it('accepts a specialization for a broader target capability', () => {
        expect(matchesTarget(
            [Area.Addition, Ability.ProcedureUnderstanding],
            generators()[0]!,
            {viewId: 'inversion', problemType: 'ArithmeticPairProblem', supportedLabels: [Ability.ProcedureInversion]}
        )).toEqual({matched: true});
    });

    it('does not use structural partOf ancestry as capability inheritance', () => {
        expect(matchesTarget(
            [Area.Addition, Ability.ProcedureExecution, Scope.LengthMeasurement],
            generators()[0]!,
            {
                viewId: 'tapemeter', problemType: 'ArithmeticPairProblem',
                supportedLabels: [Ability.ProcedureExecution, Scope.Tapemeter]
            }
        )).toEqual({
            matched: false,
            reason: 'unsupported-label',
            label: Scope.LengthMeasurement
        });
    });

    it('applies rejected boundaries to target specializations', () => {
        expect(matchesTarget(
            [Area.Addition, Ability.ProcedureExecution, Scope.NumbersSmaller10],
            generators()[0]!,
            {
                viewId: 'unbounded-only', problemType: 'ArithmeticPairProblem',
                supportedLabels: [Ability.ProcedureExecution, Scope.NumbersSmaller10],
                compatibility: [rejectTargetLabels('numeric-range-exclusion', [Scope.NumericRange])]
            }
        )).toEqual({
            matched: false,
            reason: 'rejected-label',
            label: Scope.NumericRange
        });
    });
});

describe('payload families', () => {
    it.each([{requiredLabels: []}, {requiredLabels: [Area.PatternGeneration]}])('never narrows a producer union through requirements $requiredLabels', ({requiredLabels}) => {
        const generator = {generatorId: 'family', labels: [Area.PatternGeneration], problemType: 'WritingProblem'};
        const view = {viewId: 'member', supportedLabels: [Ability.ProcedureExecution],
            compatibility: [requireTargetLabels('target-request', requiredLabels)], problemType: 'MultiDigitWritingProblem'};
        expect(buildCompatibleModulePairIndex([generator], [view]).orderedPairs).toEqual([]);
        expect(matchesTarget([Area.PatternGeneration, Ability.ProcedureExecution], generator, view))
            .toEqual({matched: false, reason: 'incompatible-type'});
    });

    it.each([null, undefined, 'UndeclaredProblem'])('fails closed for unresolved type %s on either role', problemType => {
        const generator = {...generators()[0], problemType};
        const view = {...views()[0], problemType};
        for (const [g, v] of [[generator, views()[0]], [generators()[0], view], [generator, view]] as const) {
            expect(matchesTarget(targets()[0].labels, g, v))
                .toEqual({matched: false, reason: 'incompatible-type'});
            expect(buildCompatibleModulePairIndex([g], [v]).orderedPairs).toEqual([]);
        }
    });

    it('keeps direct and indexed matching aligned when a producer gains an unsupported member', () => {
        const target = {id: 'family', labels: [Area.Addition, Ability.ProcedureExecution]};
        const generator = {...generators()[0], problemType: 'ArithmeticPairProblem'};
        const view = {...views()[0], problemType: 'ArithmeticPairProblem'};
        expect(matchTargets([target], [generator], [view]).tuples).toHaveLength(1);
        const broader = {...generator, problemType: 'ArithmeticProblem'};
        expect(matchesTarget(target.labels, broader, view)).toEqual({matched: false, reason: 'incompatible-type'});
        expect(matchTargets([target], [broader], [view]).tuples).toEqual([]);
    });
});

describe('authoritative label plans in matching', () => {
    const generator: GeneratorMatchInfo = {
        generatorId: measurementGeneratorSpec.generatorId,
        labels: [...measurementGeneratorSpec.generalLabels, ...extractSchemaLabels(MeasurementDataGeneratorSchema)],
        generalLabels: measurementGeneratorSpec.generalLabels, schema: MeasurementDataGeneratorSchema,
        spec: measurementGeneratorSpec, problemType: 'MeasurementDataProblem', matchingSourceHash: 'generator-source'
    };
    const view: ViewMatchInfo = {
        viewId: measurementViewSpec.viewId,
        supportedLabels: [...measurementViewSpec.generalLabels, ...extractSchemaLabels(MeasurementLinePlotViewSchema)],
        generalLabels: measurementViewSpec.generalLabels, schema: MeasurementLinePlotViewSchema,
        spec: measurementViewSpec, problemType: 'MeasurementDataProblem', matchingSourceHash: 'view-source'
    };
    const requests = [
        {id: 'unit-steps', labels: [Area.FrequencyDistribution, Scope.StepsOf1]},
        {id: 'single-frame', labels: [Area.FrequencyDistribution, Scope.SingleFrameOfReference]},
        {id: 'fraction-steps', labels: [Area.FrequencyDistribution, Scope.FractionNumbers, Scope.StepsOf1]},
        {id: 'single-frame-steps', labels: [Area.FrequencyDistribution, Scope.SingleFrameOfReference, Scope.StepsOf1]}
    ];

    it('uses one planner for direct, indexed, diagnostic and unmatched-target routes', () => {
        const direct = requests.flatMap(target => {
            const verdict = matchTarget(target, generator, view);
            expect(matchesTarget(target.labels, generator, view).matched).toBe(verdict.matched);
            return verdict.matched ? [{target, generatorId: generator.generatorId, viewId: view.viewId, plan: verdict.plan}] : [];
        });
        const indexed = matchTargets(requests, [generator], [view]).tuples;
        const diagnostic = diagnoseTargetMatches(requests, [generator], [view]);
        expect(indexed).toEqual(direct);
        expect(diagnostic.tuples).toEqual(direct);
        expect(indexed.map(tuple => tuple.target.id)).toEqual(['unit-steps', 'single-frame']);
        expect(findTargetsWithoutMatch(requests, [generator], [view]).map(target => target.id)).toEqual(['fraction-steps', 'single-frame-steps']);
        expect(diagnostic.rejections.map(rejection => rejection.verdict.reason)).toEqual(['incompatible-label-variants', 'incompatible-label-variants']);
        expect(indexed[0].plan.domains.find(domain => domain.field === 'numberProfile')?.alternatives.map(alternative => alternative.labels))
            .toEqual([[Scope.IntegerNumbers]]);
        expect(indexed[1].plan.domains.find(domain => domain.field === 'numberProfile')?.alternatives.map(alternative => alternative.labels))
            .toEqual([[Scope.FractionNumbers, Scope.IntegerNumbers, Scope.MixedNumbers, Scope.UnitFractions,
                Scope.HalfFractions, Scope.QuarterFractions, Scope.EighthFractions].sort()]);
    });

    it('restores byte-equivalent plans and refuses missing, stale or corrupt records', () => {
        const plan = matchTargets(requests, [generator], [view]).tuples[0].plan;
        expect(restorePersistedMatchTuple(requests[0], generator, view, JSON.parse(JSON.stringify(plan))).plan).toEqual(plan);
        expect(() => restorePersistedMatchTuple(requests[0], generator, view, undefined)).toThrow(/missing; rebuild matching/);
        expect(() => restorePersistedMatchTuple(requests[1], generator, view, plan)).toThrow(/identity mismatch/);
        expect(() => restorePersistedMatchTuple(requests[0], {...generator, matchingSourceHash: 'updated'}, view, plan)).toThrow(/inputs changed/);
        expect(() => restorePersistedMatchTuple(requests[0], generator, view, {...plan, hash: 'changed'})).toThrow(/hash mismatch/);
    });

    it('discovers newly admitted targets when only an imported rule helper changes', () => {
        let enabled = false;
        const predicate = vi.fn(() => enabled);
        const changing: ViewMatchInfo = {...view, spec: {...measurementViewSpec, compatibility: [{id: 'helper-policy', dependencies: [], predicate}]}, matchingSourceHash: 'helper-before'};
        const independent = {...view, viewId: 'unchanged', spec: {...measurementViewSpec, viewId: 'unchanged'}};
        const target = requests[0];
        expect(matchTargets([target], [generator], [changing, independent]).tuples.map(tuple => tuple.viewId)).toEqual(['unchanged']);
        enabled = true;
        predicate.mockClear();
        const currentView = {...changing, matchingSourceHash: 'helper-after'};
        const result = matchTargets([target], [generator], [currentView, independent]);
        expect(result.tuples.map(tuple => tuple.viewId)).toEqual([view.viewId, 'unchanged']);
        expect(predicate).toHaveBeenCalledOnce();
    });

    it('changes input identity for rules, schemas, defaults and declared semantic reads', () => {
        const base: GeneratorMatchInfo = {generatorId: 'g', labels: [Scope.IntegerNumbers, Scope.FractionNumbers], generalLabels: [], problemType: 'MeasurementDataProblem',
            schema: {kind: [[Scope.IntegerNumbers, Scope.FractionNumbers], selectExactLabelMap([[Scope.IntegerNumbers, 'integer'], [Scope.FractionNumbers, 'fraction']])]}};
        const withRule = {...base, compatibility: [{id: 'integer', dependencies: [{scope: 'generator' as const, label: Scope.IntegerNumbers}], predicate: () => true}]};
        expect(generatorCapabilityInputHash(withRule)).not.toBe(generatorCapabilityInputHash(base));
        expect(generatorCapabilityInputHash({...withRule, compatibility: [{...withRule.compatibility[0], predicate: () => false}]})).not.toBe(generatorCapabilityInputHash(withRule));
        expect(generatorCapabilityInputHash({...base, matchingSourceHash: 'helper-1'})).not.toBe(generatorCapabilityInputHash({...base, matchingSourceHash: 'helper-2'}));
        const defaultResolver = withLabelChoices(selectExactLabelMap([[Scope.IntegerNumbers, 'integer'], [Scope.FractionNumbers, 'fraction']]), {
            kind: 'alternatives', defaults: [{whenAll: [Scope.SingleFrameOfReference], labels: [Scope.FractionNumbers]}, {labels: [Scope.IntegerNumbers]}], contextLabels: [Scope.SingleFrameOfReference]
        });
        const withDefault = {...base, schema: {kind: [[Scope.IntegerNumbers, Scope.FractionNumbers], defaultResolver] as const}};
        expect(generatorCapabilityInputHash(withDefault)).not.toBe(generatorCapabilityInputHash(base));
        expect(generatorMatchingOntologyLabels(withDefault)).toContain(Scope.SingleFrameOfReference);
        expect(viewMatchingOntologyLabels({...view, compatibility: [{id: 'scope', dependencies: [{scope: 'generator', label: Scope.NumericRange}], predicate: () => true}], spec: undefined})).toContain(Scope.NumericRange);
        expect(generatorMatchingOntologyLabels(generator)).toContain(Scope.FractionNumbers);
    });

    it('tracks both positive and negative restriction labels as ontology dependencies', () => {
        const supported = [Scope.IntegerNumbers, Scope.FractionNumbers];
        const resolver = withLabelChoices(selectExactLabelMap([[Scope.IntegerNumbers, 'integer'], [Scope.FractionNumbers, 'fraction']]), {
            kind: 'alternatives',
            restrictions: [{relation: 'capability', whenAll: [Area.Addition], whenNone: [Area.Subtraction],
                alternatives: [[Scope.IntegerNumbers]]}]
        });
        const schema = {kind: [supported, resolver] as const};
        const restrictionLabels = [Area.Addition, Area.Subtraction];

        expect(generatorMatchingOntologyLabels({...generator, schema, labels: supported, spec: undefined}))
            .toEqual(expect.arrayContaining(restrictionLabels));
        expect(viewMatchingOntologyLabels({...view, schema, supportedLabels: supported, spec: undefined}))
            .toEqual(expect.arrayContaining(restrictionLabels));
    });

    it('does not turn unresolved schema alternatives into invariant support', () => {
        const generator: GeneratorMatchInfo = {generatorId: 'operation', labels: [Area.Addition, Area.Subtraction], problemType: 'ArithmeticPairProblem', schema: {operation: [Area.Addition, Area.Subtraction]}};
        const view: ViewMatchInfo = {viewId: 'task', supportedLabels: [], problemType: 'ArithmeticPairProblem'};
        expect(matchesTarget([Area.Addition, Area.Subtraction], generator, view)).toEqual({matched: false, reason: 'empty-label-domain'});
        const predicateGenerator = {...generator, schema: {addition: [[Area.Addition], hasLabel(Area.Addition)] as const}, labels: [Area.Addition]};
        expect(matchTargets([{id: 'absence', labels: []}], [predicateGenerator], [view]).tuples[0].plan.domains[0].alternatives[0].labels).toEqual([]);
    });
});


describe('persisted matching restoration', () => {
    const currentTargets = [
        {id: 'z-first', labels: [Area.Addition]},
        {id: 'a-second', labels: [Area.Addition]},
        {id: 'retired', labels: [Area.Addition]}
    ];
    const currentGenerators = generators();
    const currentViews = views().reverse();
    const pairIndex = buildCompatibleModulePairIndex(currentGenerators, currentViews);
    const fresh = matchTargets(currentTargets, currentGenerators, currentViews).tuples;
    const persisted = () => JSON.parse(JSON.stringify(createDependencyGraphSnapshot(
        [], undefined, buildDependencyMatchingIndex(currentTargets, fresh)
    ))).matching_index;

    it('hashes each input once for fresh matching', () => {
        const counters = createWorkCounters();
        const result = matchTargets(currentTargets, currentGenerators, currentViews, {pairIndex, counters});
        expect(result.tuples).toEqual(fresh);
        expect(counters.get('match.target_hashes')).toBe(3);
        expect(counters.get('match.generator_hashes')).toBe(1);
        expect(counters.get('match.view_hashes')).toBe(2);
        for (const tuple of result.tuples) {
            const view = currentViews.find(view => view.viewId === tuple.viewId)!;
            expect(tuple.plan.inputHash).toBe(digestIdentity({
                policy: matchingPolicyInputHash(), target: targetCapabilityInputHash(tuple.target),
                generator: generatorCapabilityInputHash(currentGenerators[0]), view: viewCapabilityInputHash(view)
            }));
        }
    });

    it('rehashes the same catalog object when a later match observes an edit', () => {
        const generator = generators()[0];
        const before = matchTargets(currentTargets, [generator], currentViews).tuples[0].plan;
        generator.matchingSourceHash = 'revised-source';
        const after = matchTargets(currentTargets, [generator], currentViews).tuples[0].plan;
        expect(after.inputHash).not.toBe(before.inputHash);
    });

    it('restores authored target and catalog pair order without changing persisted plans', () => {
        const index = persisted();
        expect(Object.keys(index.matched_pair_keys_by_target)).toEqual(['a-second', 'retired', 'z-first']);
        expect(index.matched_pair_keys_by_target['z-first']).toEqual([
            'addition#execution-view', 'addition#formalization-view'
        ]);
        const before = JSON.stringify(index);
        const restored = restorePersistedMatchTuples(currentTargets, pairIndex, index);
        expect(restored).toEqual(fresh);
        expect(JSON.stringify(index)).toBe(before);
        expect(restored.map(tuple => tuple.plan)).toEqual(fresh.map(tuple => tuple.plan));
    });

    it('retains authored order when restoring only current targets and selected pairs', () => {
        const selectedTargets = currentTargets.slice(0, 2);
        const selectedPairs = subsetCompatibleModulePairIndex(pairIndex,
            pair => pair.view.viewId === 'formalization-view');
        expect(restorePersistedMatchTuples(selectedTargets, selectedPairs, persisted()))
            .toEqual(fresh.filter(tuple => tuple.target.id !== 'retired' && tuple.viewId === 'formalization-view'));
    });

    it('restores empty target, pair and matching selections', () => {
        expect(restorePersistedMatchTuples([], pairIndex, persisted())).toEqual([]);
        expect(restorePersistedMatchTuples(currentTargets,
            subsetCompatibleModulePairIndex(pairIndex, () => false), persisted())).toEqual([]);
        expect(restorePersistedMatchTuples(currentTargets, pairIndex, buildDependencyMatchingIndex([]))).toEqual([]);
    });

    it('still rejects missing or stale plans instead of silently rematching', () => {
        const index = persisted();
        delete index.generation_plans_by_target['z-first']['addition#formalization-view'];
        expect(() => restorePersistedMatchTuples(currentTargets, pairIndex, index))
            .toThrow('Persisted generation plan missing');
        expect(() => restorePersistedMatchTuples([
            {...currentTargets[0], labels: [Area.Subtraction]}, ...currentTargets.slice(1)
        ], pairIndex, persisted())).toThrow('Persisted generation plan inputs changed');
    });
});
