import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const cases = [
    [[Scope.ImperialAreaScale], 'imperial-area'],
    [[Scope.MetricAreaScale], 'metric-area'],
    [[Scope.ImperialVolumeScale], 'imperial-volume'],
    [[Scope.MetricVolumeScale], 'metric-volume']
] as const;
const labelSets = cases.map(([labels]) => labels);
export const spec: GeneratorSpec = {
    generatorId: 'spatial-density-relations',
    generalLabels: [
        Area.UnitDimensionality, Area.ProportionalScaling, Scope.RationalNumbers, Scope.ArabicNumerals, Scope.Base10,
        Scope.NumbersWithoutNegatives, Scope.NumbersWithoutZero
    ]
};
export const SpatialDensityRelationsGeneratorSchema = {
    profile: [[...new Set(labelSets.flat())], selectExactLabelSetMap(cases), labelSets]
} as const;
export type SpatialDensityRelationsGeneratorConfig = ConfigFromSchema<typeof SpatialDensityRelationsGeneratorSchema>;
