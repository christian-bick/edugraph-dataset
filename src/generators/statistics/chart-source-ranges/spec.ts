import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const requests = [
    [[Area.FrequencyDistribution], 'observations'],
    [[Area.Median, Area.Quartile], 'observations'],
    [[Area.RelativeFrequency], 'categories'],
    [[Area.StatisticalVariable], 'series']
] as const;
const choices = requests.map(([labels]) => labels);

export const spec: GeneratorSpec = {
    generatorId: 'chart-source-ranges', generalLabels: [Scope.ArabicNumerals, Scope.Base10, Scope.NumbersWithoutNegatives]
};
export const ChartSourceRangesGeneratorSchema = {
    source: [choices.flat(), selectExactLabelSetMap(requests), choices]
} as const;
export type ChartSourceRangesGeneratorConfig = ConfigFromSchema<typeof ChartSourceRangesGeneratorSchema>;
