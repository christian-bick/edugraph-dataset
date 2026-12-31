import {Scope} from 'edugraph-ts';
import type {CanonicalNumericRange} from '../../../lib/canonical-numeric-range.ts';
import {numericExpressionCaseCount, numericExpressionRangeProfiles, type DivisorForm} from './numeric-domain.ts';
import {numericProfileBundles, profilesForRelation, type AlgebraNumericProfile} from './numeric-profiles.ts';

type Frame<T extends string> = {relation: T; numericProfile: AlgebraNumericProfile; range?: CanonicalNumericRange; divisor?: DivisorForm};
const forms = [
    ['integer', [Scope.IntegerDivisor, Scope.SingleDigitDivisor, Scope.SingleDigitSmallestOperand, Scope.SingleDigitLargestOperand]],
    ['fraction', [Scope.FractionDivisor]]
] as const;

export const expressionRangeLabels = [...new Set(numericExpressionRangeProfiles.flatMap(profile => profile.labels))];

/** Split each sign/range cell according to the original rational tickets.
 * The substitution of -1/2 for zero makes divisor weights depend on the sign. */
export function expressionFrames<T extends string>(labels: readonly string[], relation: T) {
    const choices: (readonly [readonly string[], Frame<T>, number])[] = [];
    if (!relation.startsWith('numeric-')) {
        choices.push([labels, {relation, numericProfile: 0}, 1]);
        return choices;
    }
    for (const numericProfile of profilesForRelation(relation)) {
        for (const {range, labels: bounds} of numericExpressionRangeProfiles) {
            const total = numericExpressionCaseCount(relation, numericProfile, range);
            if (!total) continue;
            const claims = [...labels, ...numericProfileBundles[numericProfile - 1]!, ...bounds];
            const frame = {range, numericProfile, relation};
            if (relation !== 'numeric-quotient') {
                choices.push([claims, frame, 1]);
                continue;
            }
            for (const [divisor, roles] of forms) {
                const count = numericExpressionCaseCount(relation, numericProfile, range, divisor);
                if (count) choices.push([[...claims, ...roles], {...frame, divisor}, count / total]);
            }
        }
    }
    return choices;
}
