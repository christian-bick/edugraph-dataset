import {Area} from 'edugraph-ts';
import {hasLabel} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';
import {comparativeSamplesSchema} from '../comparative-samples-schema.ts';

const claims = [Area.StatisticalOutlier, Area.ArithmeticMean, Area.DataStandardDeviation, Area.Median, Area.InterquartileRange];
export const spec: GeneratorSpec = {
    generatorId: 'comparative-numerical-distributions',
    generalLabels: [],
    compatibility: [{
        id: 'preserve-comparative-summary-evidence',
        dependencies: claims.flatMap(label => [
            {scope: 'target' as const, label}, {scope: 'generator' as const, label}
        ]),
        predicate: context => claims.every(label => context.exact('target', label) === context.exact('generator', label))
    }]
};

export const ComparativeNumericalDistributionsGeneratorSchema = {
    ...comparativeSamplesSchema('descriptive-distribution-comparison', [Area.EmpiricalDistributionShape], 'mean-sd'),
    extreme: [[Area.StatisticalOutlier], hasLabel(Area.StatisticalOutlier)] as const
} as const;
export type ComparativeNumericalDistributionsGeneratorConfig = ConfigFromSchema<typeof ComparativeNumericalDistributionsGeneratorSchema>;
