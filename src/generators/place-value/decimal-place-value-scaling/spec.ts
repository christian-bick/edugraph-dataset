import {Area, Scope} from 'edugraph-ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';
import {selectWeightedLabelSetMap} from '../../../lib/weighted-profiles.ts';
import {scalingProfiles, scalingRangeChoices, scalingRangeLabels} from './range-profile.ts';
import {targetLabelRule} from '../../compatibility-rules.ts';

export const spec: GeneratorSpec = {
    generatorId: 'decimal-place-value-scaling',
    generalLabels: [
        Area.PlaceValue,
        Area.ProportionalScaling,
        Area.Multiplication,
        Area.Division,
        Scope.IntegerDivisor,
        Scope.TwoDigitDivisor,
        Scope.Base10,
        Scope.ThousandthDecimals,
        // Every solution supplies both directions of the adjacent-place scale: 10 and 1/10.
        Scope.IntegerNumbers,
        Scope.UnitFractions,
        Scope.TenthFractions,
        Scope.NumbersWithoutNegatives,
        Scope.NumbersWithoutZero,
        Scope.TwoOperands
    ],
    compatibility: [targetLabelRule('decimal-scaling-independent-factors',
        [Scope.CommonDenominator, Scope.RelatedFractions],
        selected => !selected(Scope.CommonDenominator) && !selected(Scope.RelatedFractions))]
};

const resolveScalingRange = selectWeightedLabelSetMap(scalingProfiles.map(
    ({labels, range, weight}) => [labels, range, weight] as const));

export const DecimalPlaceValueScalingGeneratorSchema = {
    range: [scalingRangeLabels, resolveScalingRange, scalingRangeChoices]
} as const;

export type DecimalPlaceValueScalingGeneratorConfig = ConfigFromSchema<
    typeof DecimalPlaceValueScalingGeneratorSchema
>;
