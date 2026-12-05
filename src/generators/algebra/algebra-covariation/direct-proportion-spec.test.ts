import {Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {assessLabelDependencyCoverage} from '../../../lib/label-dependency-coverage.ts';
import {matchTargets, type GeneratorMatchInfo, type ViewMatchInfo} from '../../../lib/matching.ts';
import {generatePlannedDraw} from '../../../lib/planned-generation.ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import {inspectPositiveOwnership} from '../../../lib/spec-ownership.ts';
import {requireTargetLabels} from '../../../lib/target-policies.ts';
import {spec as grade6} from '../../../spec/ccss/grade-06.ts';
import {spec as grade7} from '../../../spec/ccss/grade-07.ts';
import type {AnyViewSpec} from '../../../types/view-spec.ts';
import {type ConfigSchema, extractSchemaLabels} from '../../../types/schema.ts';
import {AlgebraCovariationInterpretationViewSchema as interpretSchema, spec as interpret} from '../../../visuals/views/operations/algebra-covariation-interpretation/spec.ts';
import {AlgebraCovariationTableGraphViewSchema as graphSchema, spec as graph} from '../../../visuals/views/operations/algebra-covariation-table-graph/spec.ts';
import {AlgebraDependentEquationModelViewSchema as modelSchema, spec as model} from '../../../visuals/views/operations/algebra-dependent-equation-model/spec.ts';
import {AlgebraProportionalGraphInterpretationViewSchema as proportionalGraphSchema, spec as proportionalGraph} from '../../../visuals/views/operations/algebra-proportional-graph-interpretation/spec.ts';
import {ProportionalRelationshipClassificationViewSchema as classifySchema, spec as classify} from '../../../visuals/views/operations/proportional-relationship-classification/spec.ts';
import {ProportionalityConstantIdentificationViewSchema as rateSchema, spec as rate} from '../../../visuals/views/operations/proportionality-constant-identification/spec.ts';
import {AlgebraCovariationGenerator} from './generator.ts';
import {AlgebraCovariationGeneratorSchema as schema, spec} from './spec.ts';

const problemType = 'AlgebraCovariationProblem';
const makeGenerator = (generatorSchema: ConfigSchema): GeneratorMatchInfo => ({generatorId: spec.generatorId, problemType,
    labels: [...(spec.generalLabels ?? []), ...extractSchemaLabels(generatorSchema)], spec, schema: generatorSchema});
const makeView = (view: AnyViewSpec, viewSchema: ConfigSchema): ViewMatchInfo => ({viewId: view.viewId,
    problemType: view.viewId === classify.viewId ? 'ProportionalityClassificationProblem' : problemType,
    acceptedProblemTypes: [problemType], supportedLabels: [...(view.generalLabels ?? []), ...extractSchemaLabels(viewSchema)],
    schema: viewSchema, spec: view});
const available = [makeView(interpret, interpretSchema), makeView(graph, graphSchema), makeView(model, modelSchema),
    makeView(classify, classifySchema), makeView(rate, rateSchema), makeView(proportionalGraph, proportionalGraphSchema)];
const targets = grade7.filter(({id}) => /^7\.RP\.A\.2[bcd]-/.test(id));

it('matches each rate representation, the equation model and the proportional graph explanation without cross-role ownership overlap', () => {
    expect(targets).toHaveLength(7);
    expect(inspectPositiveOwnership({
        modules: [
            {role: 'generator', module_id: spec.generatorId, generalLabels: spec.generalLabels ?? [], schema},
            ...available.map(view => ({role: 'view' as const, module_id: view.viewId, generalLabels: view.spec?.generalLabels ?? [], schema: view.schema}))
        ],
        pairs: available.map(view => ({generatorId: spec.generatorId, viewId: view.viewId}))
    })).toEqual([]);
    const matches = matchTargets(targets, [makeGenerator(schema)], available).tuples;
    expect(matches).toHaveLength(7);
    expect(matches.filter(({target, viewId}) => target.id.startsWith('7.RP.A.2b-') && viewId === rate.viewId)).toHaveLength(5);
    expect(matches.filter(({target, viewId}) => target.id.startsWith('7.RP.A.2c-') && viewId === model.viewId)).toHaveLength(1);
    expect(matches.filter(({target, viewId}) => target.id.startsWith('7.RP.A.2d-') && viewId === proportionalGraph.viewId)).toHaveLength(1);
    for (const {target, plan, viewId} of matches) {
        const viewSchema = available.find(item => item.viewId === viewId)!.schema!;
        const draw = generatePlannedDraw({generator: new AlgebraCovariationGenerator(), viewSchema, plan, seed: 56, attempt: 1,
            sampleKey: `${target.id}#${spec.generatorId}#${viewId}#train#question#inst:0`});
        expect(draw.stub?.data.directProportion).toBeDefined();
        expect(draw.stub?.labels).not.toContain(Area.OrderedCoordinatePair);
        expect(draw.labels.includes(Area.OrderedCoordinatePair)).toBe(viewId === proportionalGraph.viewId);
        expect(plan.viewLabels.includes(Area.OrderedCoordinatePair)).toBe(viewId === proportionalGraph.viewId);
        expect(assessLabelDependencyCoverage({kind: 'sample', generatorId: spec.generatorId, viewId, labels: draw.labels,
            resolvedAreas: draw.resolvedAreas}).failures).toEqual([]);
    }
});

it('retains the Grade 6 and Grade 7 classification routes and their mathematical selections', () => {
    const baselineRelations = [
        [[Area.AlgebraicModeling, Area.IndependentVariable, Area.DependentVariable], 'quantitative-origin'],
        [[Area.IndependentVariable, Area.DependentVariable], 'designated-dependency'],
        [[], 'numerical-correspondence'],
        [[Area.ProportionIdentification], 'proportionality-candidate']
    ] as const;
    const [labels, , fallback] = schema.relations;
    const baselineSchema = {relations: [labels.filter(label => label !== Area.DirectProportionalDependence),
        selectExactLabelSetMap(baselineRelations), fallback]} as const;
    const originBundle = [Area.AlgebraicModeling, Area.IndependentVariable, Area.DependentVariable] as const;
    const modelBefore = makeView({...model, compatibility: [
        requireTargetLabels('dependent-equation-model-task', [Area.AlgebraicModeling]),
        {id: 'dependent-equation-model-origin-evidence', dependencies: originBundle.map(label => ({scope: 'generator', label})),
            predicate: labels => originBundle.every(label => labels.has('generator', label))}
    ]}, {});
    const cohort = [...grade6.filter(target => target.id.startsWith('6.EE.C.9-')),
        ...grade7.filter(target => target.id.startsWith('7.RP.A.2a-'))];
    const original = matchTargets(cohort, [makeGenerator(baselineSchema)], [makeView(interpret, interpretSchema),
        makeView(graph, graphSchema), modelBefore, makeView(classify, classifySchema)]).tuples;
    const revised = matchTargets(cohort, [makeGenerator(schema)], available).tuples;
    const key = ({target, viewId}: (typeof revised)[number]) => target.id + '#' + viewId;
    expect(original).toHaveLength(5);
    expect(revised.map(key).sort()).toEqual(original.map(key).sort());
    const grade6Plot = revised.find(row => row.target.id.startsWith('6.EE.C.9-tabulate-and-graph-covariation'));
    expect(grade6Plot?.viewId).toBe(graph.viewId);
    expect(grade6Plot?.plan.viewLabels).toContain(Area.OrderedCoordinatePair);
    for (const previous of original) {
        const result = revised.find(row => key(row) === key(previous))!;
        expect(result.plan.domains.filter(domain => domain.owner === 'generator')).toEqual(previous.plan.domains.filter(domain => domain.owner === 'generator'));
        if (result.viewId !== model.viewId) expect(result.plan.hash).toBe(previous.plan.hash);
        for (const seed of [2, 35, 136]) {
            const common = {generator: new AlgebraCovariationGenerator(), seed, attempt: 1,
                sampleKey: `${result.target.id}#${spec.generatorId}#${result.viewId}#train#question#inst:0`};
            const viewSchema = available.find(view => view.viewId === result.viewId)!.schema!;
            const before = generatePlannedDraw({...common, plan: previous.plan,
                viewSchema: result.viewId === model.viewId ? {} : viewSchema});
            const after = generatePlannedDraw({...common, plan: result.plan, viewSchema});
            expect(after.stub).toEqual(before.stub);
            expect(after.labels).toEqual(before.labels);
        }
    }
});
