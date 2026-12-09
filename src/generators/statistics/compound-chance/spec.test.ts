import {Ability, Area, Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {createLabelDependencyEvaluator} from '../../../lib/label-dependencies.ts';
import {matchTargets} from '../../../lib/matching.ts';
import {getAcceptedGeneratorProblemTypes, getGeneratorProblemType, getViewToProblemTypeMap} from '../../../lib/type-parser.ts';
import {extractSchemaLabels} from '../../../types/schema.ts';
import {implementationTodos, spec as activeTargets} from '../../../spec/ccss/grade-07.ts';
import {implementationTodos as highSchoolTodos, spec as highSchoolTargets} from '../../../spec/ccss/highschool-s-cp.ts';
import {spec as identifyView, CompoundEventIdentificationViewSchema} from '../../../visuals/views/statistics/compound-event-identification/spec.ts';
import {spec as countView, CompoundProbabilityExplanationViewSchema} from '../../../visuals/views/statistics/compound-probability-explanation/spec.ts';
import {spec as enumerateView, CompoundSampleSpaceViewSchema} from '../../../visuals/views/statistics/compound-sample-space/spec.ts';
import {spec as designView, CompoundSimulationDesignViewSchema} from '../../../visuals/views/statistics/compound-simulation-design/spec.ts';
import {spec as estimateView, CompoundSimulationEstimateViewSchema} from '../../../visuals/views/statistics/compound-simulation-estimate/spec.ts';
import {spec as describeView, EventSubsetDescriptionViewSchema} from '../../../visuals/views/statistics/event-subset-description/spec.ts';
import {spec as identify, CompoundEventSubsetsGeneratorSchema} from '../compound-event-subsets/spec.ts';
import {spec as count, CompoundProbabilityCountsGeneratorSchema} from '../compound-probability-counts/spec.ts';
import {spec as design, CompoundSimulationDesignsGeneratorSchema} from '../compound-simulation-designs/spec.ts';
import {spec as enumerate, CompoundTrialSampleSpacesGeneratorSchema} from '../compound-trial-sample-spaces/spec.ts';
import {spec as estimate, CompoundChanceGeneratorSchema} from './spec.ts';

it('keeps the thirteen Grade 7 permutations on their five routes and the four high-school event descriptions on their own view', () => {
    const grade7 = [...activeTargets, ...implementationTodos].filter(({id}) => id.startsWith('7.SP.C.8'));
    const highSchool = [...highSchoolTargets, ...highSchoolTodos].filter(({id}) => id.startsWith('S-CP.A.1-describe-event-'));
    const targets = [...grade7, ...highSchool];
    const viewLabels = new Set<string>([...Object.values(Ability), Scope.ProbabilityRepresentation]);
    const evaluator = createLabelDependencyEvaluator();
    const generators = [[count, CompoundProbabilityCountsGeneratorSchema], [identify, CompoundEventSubsetsGeneratorSchema],
        [enumerate, CompoundTrialSampleSpacesGeneratorSchema], [design, CompoundSimulationDesignsGeneratorSchema],
        [estimate, CompoundChanceGeneratorSchema]] as const;
    const routes = [
        ['7.SP.C.8a-explain-compound-probability', count, countView, CompoundProbabilityExplanationViewSchema],
        ['7.SP.C.8b-identify-compound-event', identify, identifyView, CompoundEventIdentificationViewSchema],
        ['7.SP.C.8b-represent-compound-sample-space', enumerate, enumerateView, CompoundSampleSpaceViewSchema],
        ['7.SP.C.8c-design-compound-simulation', design, designView, CompoundSimulationDesignViewSchema],
        ['7.SP.C.8c-estimate-compound-probability', estimate, estimateView, CompoundSimulationEstimateViewSchema],
        ['S-CP.A.1-describe-event-', identify, describeView, EventSubsetDescriptionViewSchema]
    ] as const;
    const viewTypes = getViewToProblemTypeMap();
    const result = matchTargets(targets, generators.map(([spec, schema]) => ({
        spec, schema, generatorId: spec.generatorId, problemType: getGeneratorProblemType(spec.generatorId),
        labels: [...extractSchemaLabels(schema), ...spec.generalLabels!]
    })), routes.map(([, , spec, schema]) => ({
        spec, schema, viewId: spec.viewId, problemType: viewTypes[spec.viewId],
        supportedLabels: [...extractSchemaLabels(schema), ...spec.generalLabels!]
    })));
    expect(grade7).toHaveLength(13);
    expect(highSchool).toHaveLength(4);
    expect(result.tuples).toHaveLength(targets.length);
    for (const [, generator, view] of routes) {
        const expectedTypes = generator === identify
            ? ['CompoundEventIdentificationProblem', 'EventSetDescriptionProblem', 'EventSubsetProblem']
            : [getGeneratorProblemType(generator.generatorId)];
        expect(new Set(getAcceptedGeneratorProblemTypes(viewTypes[view.viewId]))).toEqual(new Set(expectedTypes));
    }
    for (const target of targets) {
        const matches = result.tuples.filter(tuple => tuple.target.id === target.id);
        expect(matches).toHaveLength(1);
        const [{generatorId, viewId, plan}] = matches;
        const [, generator, view] = routes.find(([prefix]) => target.id.startsWith(prefix))!;
        expect([generatorId, viewId]).toEqual([generator.generatorId, view.viewId]);
        const [field] = plan.domains.filter(domain => domain.owner === 'generator');
        expect(field.alternatives).toHaveLength(1);
        const producer = [...plan.generatorLabels, ...field.alternatives[0].labels];
        expect(new Set(producer)).toEqual(new Set(target.labels.filter(label => !viewLabels.has(label))));
        expect(producer.includes(Scope.SimulationEvidence)).toBe(target.labels.includes(Area.MonteCarloEstimation));
        const annotations = evaluator.evaluate(target.labels);
        expect(annotations.errors).toEqual([]);
        expect(annotations.conflicts).toEqual([]);
        expect(annotations.assessments.filter(item => item.status === 'missing')).toEqual([]);
    }
});
