import {Scope} from 'edugraph-ts';
import {canonicalRangeProfiles} from '../../../lib/canonical-range-labels.ts';
import {hasCanonicalRangeWitness, type CanonicalNumericRange} from '../../../lib/canonical-numeric-range.ts';
import {rational} from '../helpers.ts';

/** Original bounded source support, independent of the ontology's inclusive descriptors. */
const rateFrames = [rational(1, 2), rational(2), rational(3)].flatMap(scaleFactor => {
    const scale = scaleFactor.numerator / scaleFactor.denominator;
    const maximum = Math.floor(99 / Math.max(1, scale));
    return Array.from({length: maximum}, (_, first) => Array.from({length: 7}, (_, second) =>
        ({first: first + 1, second: second + 2, scaleFactor})
    )).flat();
});
type RateFrame = typeof rateFrames[number];

/** Both consumers require the original ratio, per-one normalization and requested scaling. */
export const rateFrameValues = ({first, second, scaleFactor}: RateFrame): number[] => {
    const scale = scaleFactor.numerator / scaleFactor.denominator;
    return [first, second, first / second, 1, scale, first * scale, second * scale];
};
export const unitRateRangeProfiles = canonicalRangeProfiles.filter(profile =>
    rateFrames.some(frame => hasCanonicalRangeWitness(rateFrameValues(frame), profile.range))
);

export function unitRateFramesForRange(range: CanonicalNumericRange & {dividendDigits?: number}) {
    const profile = unitRateRangeProfiles.find(profile =>
        Object.entries(profile.range).every(([key, value]) => range?.[key as keyof CanonicalNumericRange] === value)
    );
    return profile ? rateFrames.filter(frame => hasCanonicalRangeWitness(rateFrameValues(frame), profile.range)
        && (range.dividendDigits === undefined || String(frame.first).length === range.dividendDigits)) : [];
}

// Original consequent values are 2..8. The comparison to one unit uses the original
// antecedent as dividend, even when the subsequent scaling enters a wider band.
export const unitRateIntegerProfiles = unitRateRangeProfiles.flatMap(({labels, range}) =>
    [1, 2].map(dividendDigits => ({
        labels: [...labels, Scope.IntegerDividend, Scope.IntegerDivisor, Scope.SingleDigitDivisor,
            Scope.SingleDigitSmallestOperand, dividendDigits === 1 ? Scope.SingleDigitDividend : Scope.TwoDigitDividend,
            dividendDigits === 1 ? Scope.SingleDigitLargestOperand : Scope.TwoDigitLargestOperand],
        range: {...range, dividendDigits}
    })).filter(profile => unitRateFramesForRange(profile.range).length > 0));

/** Positive nonintegral measurements keep both fraction roles visible after reduction. */
export const fractionalUnitRateMeasures = [
    rational(1, 4), rational(1, 3), rational(1, 2), rational(2, 3),
    rational(3, 4), rational(5, 4), rational(3, 2)
] as const;

const fractionalPairs = fractionalUnitRateMeasures.flatMap(first =>
    fractionalUnitRateMeasures.map(second => ({first, second})));

// Each pair is equally likely. The reciprocal is at most four. Only (3/2)/(1/4) exceeds five.
export const fractionalRateProfiles = ([5, 10] as const).map(upper => ({
    upper,
    labels: [Scope.FractionDividend, Scope.FractionDivisor,
        upper === 5 ? Scope.NumbersSmaller5 : Scope.NumbersSmaller10],
    pairs: fractionalPairs.filter(({first, second}) =>
        (first.numerator * second.denominator <= 5 * first.denominator * second.numerator) === (upper === 5))
}));
