import {Area} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const meanMad = [Area.ArithmeticMean, Area.MeanAbsoluteDeviation] as const;
const medianIqr = [Area.Median, Area.InterquartileRange] as const;
const overlap = [Area.Difference, Area.Division] as const;
const inference = [Area.StatisticalPopulation, Area.SimpleRandomSampling] as const;
const choices = [
    [[...overlap, ...meanMad], {profile: 'spread-scaled-overlap', statistics: 'mean-mad'}],
    [[...overlap, ...medianIqr], {profile: 'spread-scaled-overlap', statistics: 'median-iqr'}],
    [[...inference, ...meanMad], {profile: 'independent-population-samples', statistics: 'mean-mad'}],
    [[...inference, ...medianIqr], {profile: 'independent-population-samples', statistics: 'median-iqr'}]
] as const;

export const spec: GeneratorSpec = {generatorId: 'comparative-samples', generalLabels: []};
export const ComparativeSamplesGeneratorSchema = {
    comparison: [[...meanMad, ...medianIqr, ...overlap, ...inference], selectExactLabelSetMap(choices), choices.map(([labels]) => labels)]
} as const;
export type ComparativeSamplesGeneratorConfig = ConfigFromSchema<typeof ComparativeSamplesGeneratorSchema>;
