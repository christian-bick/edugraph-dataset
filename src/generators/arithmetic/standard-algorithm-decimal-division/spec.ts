import {Area, Scope} from 'edugraph-ts';
import {selectWeightedLabelSetMap} from '../../../lib/weighted-profiles.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';
import {decimalDivisionProfiles} from './role-profiles.ts';

export const spec: GeneratorSpec = {
    generatorId: 'standard-algorithm-decimal-division',
    generalLabels: [
        Area.DivisionStandardAlgorithm, Scope.DecimalNumbers, Scope.Base10,
        Scope.NumbersWithoutNegatives, Scope.MultipleDigitLargestOperand,
        Scope.TwoOperands,
        Scope.NumbersWithZero
    ]
};

const choices = decimalDivisionProfiles.map(profile => profile.labels);
export const StandardAlgorithmDecimalDivisionGeneratorSchema = {
    range: [[...new Set(choices.flat())], selectWeightedLabelSetMap(decimalDivisionProfiles.map(
        ({labels, value, weight}) => [labels, value, weight] as const)), choices]
} as const;

export type StandardAlgorithmDecimalDivisionGeneratorConfig = ConfigFromSchema<
    typeof StandardAlgorithmDecimalDivisionGeneratorSchema
>;
