import {Area, Scope} from 'edugraph-ts';
import {resolveCanonicalRangeFromLabels} from '../../../lib/canonical-range-labels.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';
import {generatorLabelRule} from '../../compatibility-rules.ts';
import {
    contextLabels, operandDigitProfileFallbacks, permitsRange, rangeChoices, rangeLabels,
    resolveOperandDigitProfile, resolveRange
} from './profiles.ts';

export type {OperandDigitProfile} from './profiles.ts';

const bandLabels = [...contextLabels, ...rangeLabels];

export const spec: GeneratorSpec = {
    generatorId: 'multi-digit-multiplication',
    compatibility: [generatorLabelRule('partial-products-canonical-band', bandLabels, selected => {
        const labels = bandLabels.filter(selected);
        const range = resolveCanonicalRangeFromLabels(labels);
        return range !== undefined && permitsRange(labels, range);
    })],
    generalLabels: [
        Area.MultiplicationPartialProducts,
        Scope.TwoOperands,
        Scope.IntegerNumbers,
        Scope.Base10,
        Scope.NumbersWithoutNegatives,
        Scope.NumbersWithoutZero
    ]
};

export const MultiDigitMultiplicationGeneratorSchema = {
    operandDigitProfile: [
        [
            Scope.SingleDigitSmallestOperand,
            Scope.TwoDigitSmallestOperand,
            Scope.SingleDigitLargestOperand,
            Scope.TwoDigitLargestOperand,
            Scope.ThreeDigitLargestOperand,
            Scope.FourDigitLargestOperand
        ],
        resolveOperandDigitProfile,
        operandDigitProfileFallbacks
    ],
    range: [rangeLabels, resolveRange, rangeChoices]
} as const;

export type MultiDigitMultiplicationGeneratorConfig = ConfigFromSchema<
    typeof MultiDigitMultiplicationGeneratorSchema
>;
