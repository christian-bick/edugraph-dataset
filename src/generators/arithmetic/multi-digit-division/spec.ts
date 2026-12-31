import {Area, Scope} from 'edugraph-ts';
import {resolveCanonicalRangeFromLabels} from '../../../lib/canonical-range-labels.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';
import {generatorLabelRule} from '../../compatibility-rules.ts';
import {
    contextLabels, dividendProfiles, divisorProfiles, permitsRange, rangeChoices, rangeLabels,
    resolveDividendDigits, resolveDivisorDigits, resolveRange, resolveZero
} from './profiles.ts';

const bandLabels = [...contextLabels, ...rangeLabels];

export const spec: GeneratorSpec = {
    generatorId: 'multi-digit-division',
    generalLabels: [
        Area.DivisionPartialQuotients,
        Area.Modulo,
        Area.Multiplication,
        Area.Subtraction,
        Scope.TwoOperands,
        Scope.IntegerNumbers,
        Scope.IntegerDividend,
        Scope.IntegerDivisor,
        Scope.Base10,
        Scope.NumbersWithoutNegatives
    ],
    compatibility: [
        generatorLabelRule('divisor-dividend-width', [Scope.TwoDigitDivisor, Scope.SingleDigitDividend],
            selected => !selected(Scope.TwoDigitDivisor) || !selected(Scope.SingleDigitDividend)),
        generatorLabelRule('partial-quotient-zero-profile', [
            Scope.SingleDigitDivisor, Scope.NumbersWithZero, Scope.NumbersWithoutZero
        ], selected => selected(Scope.NumbersWithZero) !== selected(Scope.NumbersWithoutZero)
            && !(selected(Scope.SingleDigitDivisor) && selected(Scope.NumbersWithZero))),
        generatorLabelRule('partial-quotient-canonical-band', bandLabels, selected => {
            const labels = bandLabels.filter(selected);
            const range = resolveCanonicalRangeFromLabels(labels);
            return range !== undefined && permitsRange(labels, range);
        })
    ]
};

export const MultiDigitDivisionGeneratorSchema = {
    divisorDigits: [divisorProfiles.flat(), resolveDivisorDigits, divisorProfiles],
    dividendDigits: [dividendProfiles.flat(), resolveDividendDigits, dividendProfiles],
    requireZero: [
        [Scope.NumbersWithZero, Scope.NumbersWithoutZero],
        resolveZero,
        [[Scope.NumbersWithZero], [Scope.NumbersWithoutZero]]
    ],
    range: [rangeLabels, resolveRange, rangeChoices]
} as const;

export type MultiDigitDivisionGeneratorConfig = ConfigFromSchema<
    typeof MultiDigitDivisionGeneratorSchema
>;
