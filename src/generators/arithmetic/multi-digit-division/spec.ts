import {Area, Scope} from 'edugraph-ts';
import {GeneratorSpec} from '../../../types/generator-spec.ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import {ConfigFromSchema, exactResolver, withLabelChoices} from '../../../types/schema.ts';
import {canonicalRangeProfiles, resolveCanonicalRangeFromLabels} from '../../../lib/canonical-range-labels.ts';
import {partialQuotientDomain} from './domain.ts';
import {generatorLabelRule} from '../../compatibility-rules.ts';
import {resolvePartialQuotientZero} from './zero-profile.ts';

// Every partial-quotient decomposition here has quotient >= 1.
const divisorProfiles = [
    [Scope.SingleDigitDivisor, Scope.SingleDigitSmallestOperand, Area.ImperfectDivisibility],
    [Scope.TwoDigitDivisor, Scope.TwoDigitSmallestOperand]
] as const;

const divisorDigitsFromLabels = selectExactLabelSetMap([
    [divisorProfiles[0], 1],
    [divisorProfiles[1], 2]
] as const);

const dividendProfiles = [
    [Scope.SingleDigitDividend, Scope.SingleDigitLargestOperand],
    [Scope.TwoDigitDividend, Scope.TwoDigitLargestOperand],
    [Scope.ThreeDigitDividend, Scope.ThreeDigitLargestOperand],
    [Scope.FourDigitDividend, Scope.FourDigitLargestOperand]
] as const;
const dividendDigitsFromLabels = selectExactLabelSetMap([
    [dividendProfiles[0], 1], [dividendProfiles[1], 2],
    [dividendProfiles[2], 3], [dividendProfiles[3], 4]
] as const);

const dividendLabels = [Scope.SingleDigitDividend, Scope.TwoDigitDividend, Scope.ThreeDigitDividend, Scope.FourDigitDividend];
const divisorLabels = [Scope.SingleDigitDivisor, Scope.TwoDigitDivisor];
const zeroLabels = [Scope.NumbersWithZero, Scope.NumbersWithoutZero];
const contextLabels = [...dividendLabels, ...divisorLabels, ...zeroLabels];
const permitsRange = (labels: string[], range: Parameters<typeof partialQuotientDomain>[3]): boolean => {
    if (!contextLabels.some(label => labels.includes(label))) return true;
    const dividend = dividendLabels.filter(label => labels.includes(label));
    const divisor = divisorLabels.filter(label => labels.includes(label));
    const zero = labels.includes(Scope.NumbersWithZero), nonzero = labels.includes(Scope.NumbersWithoutZero);
    return dividend.length === 1 && divisor.length === 1 && zero !== nonzero
        && partialQuotientDomain(dividendLabels.indexOf(dividend[0]!) + 1,
            divisor[0] === Scope.SingleDigitDivisor ? 1 : 2, zero, range).count > 0;
};
// A lower bound of 5 needs a larger band for every decomposition value to be at least 5.
const ranges = canonicalRangeProfiles.filter(({range}) => range.max <= 10000
    && (range.min === 0 || range.min === 5 && range.max >= 100));
const rangeChoices = ranges.map(({labels}) => labels);
const rangeLabels = [...new Set(rangeChoices.flat())];
const feasibilityLabels = [...dividendProfiles.flat(), ...divisorProfiles.flat(), ...zeroLabels, ...rangeLabels];
const admitsRequest = (labels: string[]): boolean => {
    const requested = feasibilityLabels.filter(label => labels.includes(label));
    return ranges.some(profile => dividendLabels.some((dividendLabel, dividendIndex) =>
        divisorLabels.some((divisorLabel, divisorIndex) => zeroLabels.some((zeroLabel, zeroIndex) =>
            requested.every(label => label === dividendLabel || label === divisorLabel || label === zeroLabel
                || label === dividendProfiles[dividendIndex]![1] || label === divisorProfiles[divisorIndex]![1]
                || divisorIndex === 0 && label === Area.ImperfectDivisibility || profile.labels.includes(label))
            && partialQuotientDomain(dividendIndex + 1, divisorIndex + 1, zeroIndex === 0, profile.range).count > 0))));
};
const resolveDivisorDigits = withLabelChoices(exactResolver((labels: string[]) => {
    const digits = divisorDigitsFromLabels(labels);
    return digits !== undefined && admitsRequest(labels) ? digits : undefined;
}), {...divisorDigitsFromLabels.labelChoices!, contextLabels: [...dividendProfiles.flat(), ...rangeLabels, ...zeroLabels]});
const resolveDividendDigits = withLabelChoices(exactResolver((labels: string[]) => {
    const digits = dividendDigitsFromLabels(labels);
    return digits !== undefined && admitsRequest(labels) ? digits : undefined;
}), {...dividendDigitsFromLabels.labelChoices!, contextLabels: [...rangeLabels, Scope.SingleDigitDivisor,
    Scope.TwoDigitDivisor, Scope.NumbersWithZero, Scope.NumbersWithoutZero], resolvedContext: true});
const resolveZero = withLabelChoices(exactResolver((labels: string[]) => {
    const zero = resolvePartialQuotientZero(labels);
    return zero !== undefined && admitsRequest(labels) ? zero : undefined;
}), {...resolvePartialQuotientZero.labelChoices!, contextLabels: [...dividendLabels, Scope.SingleDigitDivisor,
    Scope.TwoDigitDivisor, ...rangeLabels], resolvedContext: true});
const resolveRange = withLabelChoices(exactResolver((labels: string[]) => {
    const range = resolveCanonicalRangeFromLabels(labels);
    return range && permitsRange(labels, range) ? range : undefined;
}), {kind: 'alternatives', relation: 'capability', alternatives: rangeChoices, contextLabels, resolvedContext: true});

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
    compatibility: [generatorLabelRule('divisor-dividend-width', [
        Scope.TwoDigitDivisor, Scope.SingleDigitDividend
    ], selected => !selected(Scope.TwoDigitDivisor) || !selected(Scope.SingleDigitDividend)),
        generatorLabelRule('partial-quotient-zero-profile', [
            Scope.SingleDigitDivisor, Scope.NumbersWithZero, Scope.NumbersWithoutZero
        ], selected => selected(Scope.NumbersWithZero) !== selected(Scope.NumbersWithoutZero)
            && !(selected(Scope.SingleDigitDivisor) && selected(Scope.NumbersWithZero))),
        generatorLabelRule('partial-quotient-canonical-band', [...contextLabels, ...rangeLabels], selected => {
            const labels = [...contextLabels, ...rangeLabels].filter(selected);
            const range = resolveCanonicalRangeFromLabels(labels);
            return range !== undefined && permitsRange(labels, range);
        })]
};

export const MultiDigitDivisionGeneratorSchema = {
    divisorDigits: [
        divisorProfiles.flat(),
        resolveDivisorDigits,
        divisorProfiles
    ],
    dividendDigits: [
        dividendProfiles.flat(),
        resolveDividendDigits,
        dividendProfiles
    ],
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
