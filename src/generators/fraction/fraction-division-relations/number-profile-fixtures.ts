import {Scope} from 'edugraph-ts/generated';
import type {FractionDivisionRelationProblem, FractionQuotientValue} from '../../../types/problems.ts';

const denominations: Record<number, string> = {2: Scope.HalfFractions, 3: Scope.ThirdFractions,
    4: Scope.QuarterFractions, 6: Scope.SixthFractions, 8: Scope.EighthFractions, 10: Scope.TenthFractions};

/** Expected number claims read independently from the mathematical evidence projected by every consuming view. */
export function expectedDivisionClaims(data: FractionDivisionRelationProblem): string[] {
    const {dividend, divisor, model, multiplicationWitness} = data;
    const labels = new Set<string>([Scope.IntegerNumbers, Scope.UnitFractions]);
    if (dividend.denominator === 1) labels.add(dividend.numerator < 10 ? Scope.SingleDigitDividend : Scope.TwoDigitDividend);
    if (divisor.denominator === 1) labels.add(divisor.numerator < 10 ? Scope.SingleDigitDivisor : Scope.TwoDigitDivisor);
    const classify = ({numerator, denominator}: FractionQuotientValue, forceFraction = false) => {
        if (denominator === 1 && !forceFraction) return;
        if (denominations[denominator]) labels.add(denominations[denominator]!);
        if (numerator >= denominator) labels.add(Scope.ImproperFractions);
        if (numerator > 1 && numerator < denominator) labels.add(Scope.NonUnitFractions);
    };
    [dividend, divisor, data.quotient, {numerator: 1, denominator: model.ticksPerWhole}].forEach(value => classify(value));
    if (model.remainderTicks > 0) classify(model.fractionalGroup);
    if (multiplicationWitness) classify(multiplicationWitness.unreducedProduct, true);
    if (dividend.denominator > 1 && divisor.denominator > 1) {
        if (dividend.numerator === divisor.numerator) labels.add(Scope.CommonNumerator);
        if (dividend.denominator !== divisor.denominator) labels.add(Scope.UnlikeDenominators);
        // Every original fractional denominator is named and specializes CommonDenominator in the ontology.
    }
    return [...labels].sort();
}
