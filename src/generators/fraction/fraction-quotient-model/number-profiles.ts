import {Area, Scope} from 'edugraph-ts';
import {createCanonicalNumericRange} from '../../../lib/canonical-numeric-range.ts';
import {requiredNumberLabels, type RequiredNumberQuantity} from '../../../lib/fraction-claims.ts';
import {quotientRangePairs, type QuotientRangePair} from './numeric-domain.ts';
import {numericProfiles, type QuotientNumericProfile} from './numeric-profiles.ts';
import {quotientRangeMappings, quotientUpperBounds} from './range-profile.ts';

const relationProfiles = [
    {name: 'fraction-as-quotient', role: 'notation', labels: [Scope.FractionNumbers, Scope.IntegerDividend,
        Scope.IntegerDivisor, Scope.SingleDigitDivisor, Scope.SingleDigitSmallestOperand, Scope.SingleDigitLargestOperand]},
    {name: 'whole-sharing-equation', role: 'whole-sharing', labels: [Area.Equation, Scope.IntegerDividend,
        Scope.IntegerDivisor, Scope.SingleDigitDivisor, Scope.FractionQuotient, Scope.SingleDigitSmallestOperand, Scope.SingleDigitLargestOperand]},
    {name: 'unit-divisor-basic', role: 'unit-divisor', labels: [Scope.IntegerDividend, Scope.FractionDivisor]},
    {name: 'unit-divisor-inverse', role: 'unit-divisor', labels: [Area.Multiplication, Scope.IntegerDividend, Scope.FractionDivisor]},
    {name: 'unit-divisor-equation', role: 'unit-divisor', labels: [Area.Equation, Scope.IntegerDividend, Scope.FractionDivisor]}
] as const;

export type QuotientRelation = typeof relationProfiles[number]['name'];
export type QuotientNumberProfile = Readonly<{
    relation: QuotientRelation;
    numericProfile: QuotientNumericProfile;
    upper: number;
    pairs: readonly QuotientRangePair[];
}>;
const integer = (value: number): RequiredNumberQuantity => ({form: 'integer', value});
const fraction = (numerator: number, denominator: number): RequiredNumberQuantity => ({form: 'fraction', numerator, denominator});

function quotientNumberLabels(relation: QuotientRelation, [first, second]: QuotientRangePair): string[] {
    // Both whole-sharing routes request the original written quotient, even for an integral result.
    const quantities = relation.startsWith('unit-divisor')
        ? [integer(first), fraction(1, second), integer(first * second)]
        : [integer(first), integer(second), fraction(first, second)];
    if (relation === 'unit-divisor-inverse') quantities.push(fraction(first * second, second));
    return requiredNumberLabels(quantities);
}

export const quotientNumberProfiles = relationProfiles.flatMap(({name: relation, role, labels: roleLabels}) =>
    numericProfiles.flatMap(numericProfile => {
        const exactNotation = numericProfile === 'proper' || numericProfile === 'improper';
        if (exactNotation !== (role === 'notation')) return [];
        return quotientRangeMappings.flatMap(([range, upper]) => {
            if (!quotientUpperBounds(role, numericProfile === 'zero').includes(upper)) return [];
            const pairs = quotientRangePairs(role, numericProfile, createCanonicalNumericRange(upper));
            const buckets = new Map<string, {labels: string[]; pairs: QuotientRangePair[]}>();
            for (const pair of pairs) {
                const labels: string[] = [...roleLabels, range, Scope.NumbersWithoutNegatives,
                    numericProfile === 'zero' ? Scope.NumbersWithZero : Scope.NumbersWithoutZero,
                    ...quotientNumberLabels(relation, pair)];
                const key = JSON.stringify(labels);
                const bucket = buckets.get(key) ?? {labels, pairs: []};
                bucket.pairs.push(pair);
                buckets.set(key, bucket);
            }
            return [...buckets.values()].map(bucket => ({labels: bucket.labels,
                value: {relation, numericProfile, upper, pairs: bucket.pairs} as QuotientNumberProfile,
                mass: bucket.pairs.length / pairs.length}));
        });
    })
);
