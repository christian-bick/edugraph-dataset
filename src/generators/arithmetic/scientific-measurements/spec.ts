import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

// Both conversions use the factor 1,000. Only the selected unit and the
// original rate are assessed, not the unused third unit in the payload.
const profiles = [
    [[Scope.RationalNumbers, Scope.NumbersWithNegatives, Area.Multiplication], 'small'],
    [[Scope.IntegerNumbers, Scope.NumbersWithoutNegatives, Area.Division,
        Scope.IntegerDividend, Scope.FourDigitDividend, Scope.IntegerDivisor, Scope.MultipleDigitDivisor,
        Scope.MultipleDigitSmallestOperand, Scope.FourDigitLargestOperand], 'large']
] as const;

export const spec: GeneratorSpec = {
    generatorId: 'scientific-measurements',
    generalLabels: [Area.UnitScaleRelation, Scope.MultipleFramesOfReference, Area.UnitConversion, Scope.NumbersWithZero, Scope.TwoOperands]
};
export const ScientificMeasurementsGeneratorSchema = {
    profile: [profiles.flatMap<string>(([labels]) => labels),
        selectExactLabelSetMap(profiles), profiles.map(([labels]) => labels)]
} as const;
export type ScientificMeasurementsGeneratorConfig = ConfigFromSchema<typeof ScientificMeasurementsGeneratorSchema>;
