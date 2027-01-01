import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const profiles = [
    [[Area.EventIndependence], 'independence'],
    [[Area.EventIndependence, Scope.FixedLengthJointTrial], 'stage-independence'],
    [[Area.ConditionalProbability], 'conditional'],
    [[Area.EventIndependence, Area.ConditionalProbability], 'combined'],
    [[Area.ClassicalProbability, Area.ConditionalProbability], 'classical'],
    [[Area.AdditionProbabilityRule, Area.DiscreteUniformDistribution], 'addition'],
    [[Area.MultiplicationProbabilityRule, Area.DiscreteUniformDistribution], 'multiplication']
] as const;
const labelSets = profiles.map(([labels]) => labels);
const claims = [...new Set(labelSets.flat())];

export const spec: GeneratorSpec = {
    generatorId: 'two-event-probability-model',
    generalLabels: [],
    compatibility: [{
        id: 'preserve-exact-probability-relationship',
        dependencies: claims.flatMap(label => [
            {scope: 'target' as const, label}, {scope: 'generator' as const, label}
        ]),
        predicate: context => claims.every(label => context.exact('target', label) === context.exact('generator', label))
    }]
};

export const TwoEventProbabilityModelGeneratorSchema = {
    profile: [claims, selectExactLabelSetMap(profiles), labelSets]
} as const;
export type TwoEventProbabilityModelGeneratorConfig = ConfigFromSchema<typeof TwoEventProbabilityModelGeneratorSchema>;
