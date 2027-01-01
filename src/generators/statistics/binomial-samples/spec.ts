import {Area} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

export const spec: GeneratorSpec = {
    generatorId: 'binomial-samples',
    generalLabels: [Area.BinomialDistribution]
};
const profiles = [
    [[Area.RelativeFrequency, Area.ParameterEstimation], 'estimate'],
    [[Area.ConfidenceInterval, Area.MarginOfError], 'precision']
] as const;
const alternatives = profiles.map(([labels]) => labels);
export const BinomialSamplesGeneratorSchema = {
    relation: [[...new Set(alternatives.flat())], selectExactLabelSetMap(profiles), alternatives]
} as const;
export type BinomialSamplesGeneratorConfig = ConfigFromSchema<typeof BinomialSamplesGeneratorSchema>;
