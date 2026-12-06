import {Area} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const choices = [
    [[Area.FrequencyDistribution], 'counts'],
    [[Area.RelativeFrequency], 'relative'],
    [[Area.ConditionalRelativeFrequency, Area.ContingencyAssociation], 'conditional']
] as const;
const alternatives = choices.map(([labels]) => labels);

export const spec: GeneratorSpec = {
    generatorId: 'bivariate-categorical-data',
    generalLabels: []
};

export const BivariateCategoricalDataGeneratorSchema = {
    measure: [[...new Set(alternatives.flat())], selectExactLabelSetMap(choices), alternatives]
} as const;
export type BivariateCategoricalDataGeneratorConfig = ConfigFromSchema<typeof BivariateCategoricalDataGeneratorSchema>;
