import {Area, Scope} from 'edugraph-ts';
import {selectWeightedLabelSetMap} from '../../../lib/weighted-profiles.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';
import {densityProfiles} from './domain.ts';

export const spec: GeneratorSpec = {
    generatorId: 'spatial-density-relations',
    generalLabels: [
        Area.UnitDimensionality, Area.ProportionalScaling, Area.Multiplication, Area.Division,
        Scope.MultiStep, Scope.TwoOperands, Scope.RationalNumbers, Scope.ArabicNumerals, Scope.Base10,
        Scope.NumbersWithoutNegatives, Scope.NumbersWithoutZero, Scope.IntegerDividend, Scope.IntegerDivisor
    ]
};
const choices = densityProfiles.map(({labels}) => labels.filter(label => !spec.generalLabels.includes(label)));
export const SpatialDensityRelationsGeneratorSchema = {
    profile: [[...new Set(choices.flat())], selectWeightedLabelSetMap(choices.map((labels, index) =>
        [labels, index, densityProfiles[index]!.weight] as const)), choices]
} as const;
export type SpatialDensityRelationsGeneratorConfig = ConfigFromSchema<typeof SpatialDensityRelationsGeneratorSchema>;
