import {Area, Scope} from 'edugraph-ts';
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

// Integer labels on symbolic frames describe the displayed constants and coefficients.
// Operand counts include nested groups. Quotients also carry the written dividend's role.
const relations = [
    [[Area.AlgebraicExpression, Scope.RationalNumbers], 'plain'],
    [[Area.ArithmeticExpression, Area.Term, Scope.RationalNumbers], 'numeric-terms'],
    [[Area.AlgebraicExpression, Area.Term, Scope.IntegerNumbers], 'symbolic-terms'],
    [[Area.ArithmeticExpression, Area.Factor, Scope.RationalNumbers], 'numeric-factors'],
    [[Area.AlgebraicExpression, Area.Factor, Scope.IntegerNumbers], 'symbolic-factors'],
    [[Area.AlgebraicExpression, Area.Coefficient, Scope.IntegerNumbers], 'symbolic-coefficient'],
    [[Area.ArithmeticExpression, Area.Addition, Scope.RationalNumbers, Scope.TwoOperands], 'numeric-sum'],
    [[Area.AlgebraicExpression, Area.Addition, Scope.IntegerNumbers, Scope.TwoOperands], 'symbolic-sum'],
    [[Area.ArithmeticExpression, Area.Multiplication, Scope.RationalNumbers, Scope.ThreeOperands], 'numeric-product'],
    [[Area.AlgebraicExpression, Area.Multiplication, Scope.IntegerNumbers, Scope.ThreeOperands], 'symbolic-product'],
    [[Area.ArithmeticExpression, Area.Division, Scope.RationalNumbers, Scope.TwoOperands,
        Scope.IntegerDividend, Scope.SingleDigitDividend], 'numeric-quotient'],
    [[Area.AlgebraicExpression, Area.Division, Scope.IntegerNumbers, Scope.TwoOperands,
        Scope.IntegerDividend, Scope.SingleDigitDividend], 'symbolic-quotient'],
    [[Area.ArithmeticExpression, Area.GroupingSymbol, Area.Operand, Scope.RationalNumbers, Scope.ThreeOperands], 'numeric-grouped'],
    [[Area.AlgebraicExpression, Area.GroupingSymbol, Area.Operand, Scope.IntegerNumbers], 'symbolic-grouped'],
    [[Area.AlgebraicExpression, Area.NumericSubstitution, Area.OrderOfOperations], 'substitution'],
    [[Area.AlgebraicExpression, Area.AlgebraicModeling], 'modeling']
] as const;

export const frames = relations.flatMap(([labels, relation]) => expressionFrames([...labels], relation));
