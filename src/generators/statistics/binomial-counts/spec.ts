import {Area} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

export const spec: GeneratorSpec = {
    generatorId: 'binomial-counts',
    generalLabels: []
};
const profiles = [
    [[Area.BinomialDistribution], 'model'],
    [[Area.BinomialDistribution, Area.ProbabilityMassFunction], 'mass'],
    [[Area.BinomialDistribution, Area.CumulativeDistributionFunction], 'cumulative'],
    [[Area.BinomialDistribution, Area.ExpectedValue, Area.RandomVariableStandardDeviation], 'moments'],
    [[Area.BinomialDistribution, Area.NormalApproximation], 'normal']
] as const;
const alternatives = profiles.map(([labels]) => labels);
export const BinomialCountsGeneratorSchema = {
    relation: [[...new Set(alternatives.flat())], selectExactLabelSetMap(profiles), alternatives]
} as const;
export type BinomialCountsGeneratorConfig = ConfigFromSchema<typeof BinomialCountsGeneratorSchema>;
