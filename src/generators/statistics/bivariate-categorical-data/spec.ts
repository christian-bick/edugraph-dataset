import {Area} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const choices = [
    [[Area.FrequencyDistribution], 'counts'],
    [[Area.RelativeFrequency], 'relative'],
    [[Area.ConditionalRelativeFrequency, Area.ContingencyAssociation], 'conditional'],
    [[Area.FrequencyDistribution, Area.EventIndependence], 'independence'],
    [[Area.ConditionalRelativeFrequency, Area.ConditionalProbability], 'conditional-estimate']
] as const;
const alternatives = choices.map(([labels]) => labels);

export const spec: GeneratorSpec = {
    generatorId: 'bivariate-categorical-data',
    generalLabels: [],
    compatibility: [{
        id: 'preserve-table-event-model',
        dependencies: [Area.EventIndependence, Area.ConditionalProbability].flatMap(label => [
            {scope:'target' as const,label}, {scope:'generator' as const,label}
        ]),
        predicate: context => [Area.EventIndependence, Area.ConditionalProbability]
            .every(label => context.exact('target',label) === context.exact('generator',label))
    }]
};

export const BivariateCategoricalDataGeneratorSchema = {
    measure: [[...new Set(alternatives.flat())], selectExactLabelSetMap(choices), alternatives]
} as const;
export type BivariateCategoricalDataGeneratorConfig = ConfigFromSchema<typeof BivariateCategoricalDataGeneratorSchema>;
