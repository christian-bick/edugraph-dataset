import {Ability, Area, Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {createLabelDependencyEvaluator} from '../../../lib/label-dependencies.ts';
import {matchTargets} from '../../../lib/matching.ts';
import {getAcceptedGeneratorProblemTypes, getGeneratorProblemType, getViewToProblemTypeMap} from '../../../lib/type-parser.ts';
import {extractSchemaLabels} from '../../../types/schema.ts';
import {implementationTodos, spec as activeTargets} from '../../../spec/ccss/grade-07.ts';
import {spec as identifyView, CompoundEventIdentificationViewSchema} from '../../../visuals/views/statistics/compound-event-identification/spec.ts';
import {spec as countView, CompoundProbabilityExplanationViewSchema} from '../../../visuals/views/statistics/compound-probability-explanation/spec.ts';
import {spec as enumerateView, CompoundSampleSpaceViewSchema} from '../../../visuals/views/statistics/compound-sample-space/spec.ts';
import {spec as designView, CompoundSimulationDesignViewSchema} from '../../../visuals/views/statistics/compound-simulation-design/spec.ts';
import {spec as estimateView, CompoundSimulationEstimateViewSchema} from '../../../visuals/views/statistics/compound-simulation-estimate/spec.ts';
import {spec as identify, CompoundEventSubsetsGeneratorSchema} from '../compound-event-subsets/spec.ts';
import {spec as count, CompoundProbabilityCountsGeneratorSchema} from '../compound-probability-counts/spec.ts';
import {spec as design, CompoundSimulationDesignsGeneratorSchema} from '../compound-simulation-designs/spec.ts';
import {spec as enumerate, CompoundTrialSampleSpacesGeneratorSchema} from '../compound-trial-sample-spaces/spec.ts';
import {spec as estimate, CompoundChanceGeneratorSchema} from './spec.ts';

it('matches exactly thirteen approved target permutations through five narrow payload routes', () => {
    const targets = [...activeTargets, ...implementationTodos].filter(({id}) => id.startsWith('7.SP.C.8'));
    const viewLabels = new Set<string>([...Object.values(Ability), Scope.ProbabilityRepresentation]);
    const evaluator = createLabelDependencyEvaluator();
    const generators = [[count, CompoundProbabilityCountsGeneratorSchema], [identify, CompoundEventSubsetsGeneratorSchema],
        [enumerate, CompoundTrialSampleSpacesGeneratorSchema], [design, CompoundSimulationDesignsGeneratorSchema],
        [estimate, CompoundChanceGeneratorSchema]] as const;
    const views = [[countView, CompoundProbabilityExplanationViewSchema], [identifyView, CompoundEventIdentificationViewSchema],
        [enumerateView, CompoundSampleSpaceViewSchema], [designView, CompoundSimulationDesignViewSchema],
        [estimateView, CompoundSimulationEstimateViewSchema]] as const;
    const owners = new Map(views.map(([spec], index) => [spec.viewId, generators[index]![0].generatorId]));
    const viewTypes = getViewToProblemTypeMap();
    const result = matchTargets(targets, generators.map(([spec, schema]) => ({
        spec, schema, generatorId: spec.generatorId, problemType: getGeneratorProblemType(spec.generatorId),
        labels: [...extractSchemaLabels(schema), ...spec.generalLabels!]
    })), views.map(([spec, schema]) => ({
        spec, schema, viewId: spec.viewId, problemType: viewTypes[spec.viewId],
        supportedLabels: [...extractSchemaLabels(schema), ...spec.generalLabels!]
    })));
    expect(targets).toHaveLength(13);
    expect(result.tuples).toHaveLength(13);
    for (const [view] of views) expect(getAcceptedGeneratorProblemTypes(viewTypes[view.viewId])).toEqual([getGeneratorProblemType(owners.get(view.viewId)!)]);
    for (const target of targets) {
        const matches = result.tuples.filter(tuple => tuple.target.id === target.id);
        expect(matches).toHaveLength(1);
        const [{generatorId, viewId, plan}] = matches;
        expect(generatorId).toBe(owners.get(viewId));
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
