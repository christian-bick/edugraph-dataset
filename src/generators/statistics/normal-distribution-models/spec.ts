import {Area} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const profiles = [
    [[Area.ArithmeticMean, Area.DataStandardDeviation, Area.ParameterEstimation], 'fit'],
    [[Area.EmpiricalDistributionShape], 'assess'],
    [[Area.CumulativeDistributionFunction, Area.PercentageEquivalence], 'area']
] as const;
const labelSets = profiles.map(([labels]) => labels);
const claims = [...new Set(labelSets.flat())];
export const spec: GeneratorSpec = {
    generatorId: 'normal-distribution-models',
    generalLabels: [Area.NormalDistribution],
    compatibility: [{
        id: 'preserve-normal-family-evidence',
        dependencies: claims.flatMap(label => [
            {scope: 'target' as const, label}, {scope: 'generator' as const, label}
        ]),
        predicate: context => claims.every(label => context.exact('target', label) === context.exact('generator', label))
    }]
};
export const NormalDistributionModelsGeneratorSchema = {
    profile: [claims, selectExactLabelSetMap(profiles), labelSets]
} as const;
export type NormalDistributionModelsGeneratorConfig = ConfigFromSchema<typeof NormalDistributionModelsGeneratorSchema>;
