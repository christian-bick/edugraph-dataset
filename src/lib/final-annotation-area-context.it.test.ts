import {afterEach, describe, expect, it, vi} from 'vitest';
import {Ability, Area, Scope} from 'edugraph-ts/generated';
import type {GeneratorCatalogEntry, ViewCatalogEntry} from './generation.ts';
import {computeSampleSeed, resolvePairCapabilities} from './generation.ts';
import {generateModuleSamples} from './generation-orchestration.ts';
import {resolvePlannedConfigurations} from './planned-generation.ts';
import {matchTargets} from './matching.ts';
import {createLabelDependencyEvaluator} from './label-dependencies.ts';
import {enumerateDependencyAuditSelections, dependencyAuditResolvedAreas} from './label-dependency-audit.ts';
import {resolveDependencyAuditAnnotation} from './label-dependency-annotation-resolution.ts';
import {resolvedAnnotationAreas} from './final-annotations.ts';
import * as coverage from './label-dependency-coverage.ts';

// A supplied broad claim survives an ignore applied to the specific claim. This
// cannot be reproduced by expanding every final Area into implicit ancestors.
const evaluator = createLabelDependencyEvaluator({version: 1,
    context: {allAreasWithin: [Area.FormalMathematics, Area.IntuitiveMathematics], requireArea: true},
    facets: {zero: {root: Scope.NumericZero}},
    rules: [{id: 'explicit-notation', when: {areaWithin: {
        root: Area.NumberNotation, ignore: [Area.DigitNotation]}}, assess: ['zero']}]
});
const expectedAreas = [Area.NumberNotation, Area.DigitNotation].sort();
function fixture(broadInferred = false) {
    const generalLabels = [broadInferred ? Area.DigitNotation : Area.NumberNotation];
    const inferredArea = broadInferred ? Area.NumberNotation : Area.DigitNotation;
    const generator = {type: 'arithmetic' as const, schema: {}, generate: () => ({data: {value: 1}})};
    const entry = {generatorId: 'area-context', generator, schema: {}, generalLabels, labels: generalLabels,
        module: {id: 'area-context', relativePath: 'area-context', absolutePath: '', category: null},
        problemType: 'ArithmeticPairProblem', spec: {generatorId: 'area-context', generalLabels,
            inferredLabels: [{produces: [inferredArea], infer: () => [inferredArea]}]}} as GeneratorCatalogEntry;
    const view = {viewId: 'area-context-view', generalLabels: [Ability.ProcedureExecution], schema: {},
        module: {id: 'area-context-view', relativePath: 'area-context-view', absolutePath: '', category: null},
        supportedLabels: [Ability.ProcedureExecution], problemType: 'ArithmeticPairProblem',
        spec: {viewId: 'area-context-view', generalLabels: [Ability.ProcedureExecution]}} as ViewCatalogEntry;
    const targets = ['first', 'second'].map(id => ({id, labels: [Area.NumberNotation, Ability.ProcedureExecution]}));
    return {entry, view, tuples: matchTargets(targets, [entry], [view]).tuples};
}

afterEach(() => vi.restoreAllMocks());
describe('raw Area context across final projection', () => {
    it('keeps runtime, source and recorded-plan context aligned through fallback and duplicate reuse', () => {
        const {entry, view, tuples} = fixture();
        expect(tuples).toHaveLength(2);
        const checked: string[] = [];
        vi.spyOn(console, 'warn').mockImplementation(() => {});
        vi.spyOn(coverage, 'assertLabelDependencyCoverage').mockImplementation((input, location) => {
            expect(input.resolvedAreas).toEqual(expectedAreas);
            expect(input.labels).not.toContain(Area.NumberNotation);
            expect(evaluator.evaluate(input.labels).assessments).toEqual([]);
            expect(evaluator.evaluate(input.labels, input.resolvedAreas).assessments)
                .toEqual([expect.objectContaining({ruleId: 'explicit-notation', status: 'missing'})]);
            checked.push(location!);
            return coverage.assessLabelDependencyCoverage(input);
        });
        const samples = generateModuleSamples(entry, new Map([[view.viewId, view]]), tuples,
            'train', new Map(), new Map());
        expect(samples).toHaveLength(2);
        expect(checked.length).toBeGreaterThan(100); // ordinary, retried, fallback and reuse checks
        expect(samples[0]!.associatedTargetIds.has('second')).toBe(true);
        expect(samples[1]!.replay).toEqual(samples[0]!.replay); // solution reuses the actual Question draw
        for (const sample of samples) {
            const recorded = dependencyAuditResolvedAreas({sample_key: sample.sampleKey, file_name: sample.fileName,
                generator: entry.generatorId, view: view.viewId, generation_plan: sample.plan,
                generation_replay: sample.replay, seed: sample.seed, attempt: sample.attempt});
            expect(recorded.issues).toEqual([]);
            const storedContext = resolvedAnnotationAreas([...recorded.areas, ...sample.problem.labels]);
            expect(sample.resolvedAreas).toEqual(expectedAreas);
            expect(storedContext).toEqual(sample.resolvedAreas);
            expect(evaluator.evaluate(sample.problem.labels, storedContext))
                .toEqual(evaluator.evaluate(sample.problem.labels, sample.resolvedAreas));
            expect(sample.replay).not.toHaveProperty('resolvedAreas');
            expect(sample.problem).not.toHaveProperty('resolvedAreas');
        }
        const plan = tuples[0]!.plan;
        const annotation = resolveDependencyAuditAnnotation({id: 'source', plan,
            selection: enumerateDependencyAuditSelections(plan).selections[0]!, generator: entry, view});
        expect(annotation.resolvedAreas).toEqual(samples[0]!.resolvedAreas);
        expect(annotation.labels).toEqual(samples[0]!.problem.labels);
        expect(evaluator.evaluate(annotation.labels, annotation.resolvedAreas))
            .toEqual(evaluator.evaluate(samples[0]!.problem.labels, samples[0]!.resolvedAreas));
    });

    it('retains an actually inferred broad Area in direct, planned and source resolution without inventing ancestors', () => {
        const {entry, view, tuples} = fixture(true);
        const plan = tuples[0]!.plan;
        const sampleKey = 'first#area-context#area-context-view#train#question#inst:0';
        const resolved = resolvePlannedConfigurations({generatorSchema: entry.generator.schema, viewSchema: view.schema,
            generatorSpec: entry.spec, viewSpec: view.spec, plan, seed: computeSampleSeed(sampleKey, 1), attempt: 1,
            sampleKey});
        const direct = resolvePairCapabilities({targetLabels: plan.targetLabels,
            generatorGeneralLabels: plan.generatorLabels, generatorResolvedLabels: resolved.generatorLabels,
            generatorSpec: entry.spec, generatorSchema: entry.generator.schema, viewGeneralLabels: plan.viewLabels,
            viewSchema: view.schema, viewSpec: view.spec, seed: 9});
        const annotation = resolveDependencyAuditAnnotation({id: 'inferred-broad', plan,
            selection: enumerateDependencyAuditSelections(plan).selections[0]!, generator: entry, view});
        for (const result of [resolved, direct, annotation]) {
            expect(result.labels).not.toContain(Area.NumberNotation);
            expect(result.resolvedAreas).toEqual(expectedAreas);
            expect(evaluator.evaluate(result.labels, result.resolvedAreas).assessments).toHaveLength(1);
        }
        expect(annotation.annotationResolution).toMatchObject({status: 'exhaustive', outcome: {
            inferredLabels: [Area.NumberNotation]}});
        const stored = {sample_key: sampleKey, file_name: 'fixture.png', generator: entry.generatorId,
            view: view.viewId, labels: resolved.labels, generation_plan: plan, generation_replay: resolved.replay};
        const persisted = dependencyAuditResolvedAreas({...stored, resolved_areas: resolved.resolvedAreas});
        expect(persisted).toEqual({areas: expectedAreas, issues: []});
        expect(evaluator.evaluate(resolved.labels, persisted.areas))
            .toEqual(evaluator.evaluate(resolved.labels, resolved.resolvedAreas));
        // Legacy provenance cannot establish an inferred ancestor absent from both plan and final labels.
        expect(dependencyAuditResolvedAreas(stored)).toEqual({areas: [Area.DigitNotation], issues: []});
        expect(plan.generatorLabels).toEqual([Area.DigitNotation]);
        expect(resolvedAnnotationAreas([Area.DigitNotation])).toEqual([Area.DigitNotation]);
    });
});
