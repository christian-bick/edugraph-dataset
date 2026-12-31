import {Area, Scope} from 'edugraph-ts';
import type {LabelChoiceRestriction} from '../../types/schema.ts';
import {createCanonicalNumericRange} from '../../lib/canonical-numeric-range.ts';
import {requiredNumberLabels, type RequiredNumberQuantity} from '../../lib/fraction-claims.ts';
import type {GeneratorCompatibilityRule} from '../../types/compatibility.ts';
import type {FractionProductFractionOperand, FractionProductMixedOperand} from '../../types/problems.ts';
import {fractionProductDomain, fractionProductProfiles, fractionProductUpperBounds,
    type FractionProductContract, type FractionProductOperands} from './fraction-product-domain.ts';
import {operandWidthLabels} from '../operand-width-labels.ts';
import {partitionNumberDomain} from './weighted-number-partitions.ts';

const partition = [Area.FractionNumeratorInterpretation, Area.FractionDenominatorInterpretation,
    Scope.FractionNumbers, Scope.EqualShares];

const shapes = {
    'fraction-partition-proper': [...partition, Scope.ProperFractions],
    'fraction-partition-improper': [...partition, Scope.ImproperFractions],
    'fraction-equation-proper': [Area.Equation, Scope.FractionNumbers, Scope.ProperFractions],
    'fraction-equation-improper': [Area.Equation, Scope.FractionNumbers, Scope.ImproperFractions],
    'mixed-equation': [Area.Equation, Scope.MixedNumbers, Scope.ImproperFractions]
};

const written = (numerator: number, denominator: number): RequiredNumberQuantity => denominator === 1
    ? {form: 'integer', value: numerator} : {form: 'fraction', numerator, denominator};
const operand = (value: FractionProductFractionOperand | FractionProductMixedOperand): RequiredNumberQuantity =>
    value.form === 'fraction' ? written(value.numerator, value.denominator)
        : {form: 'mixed', whole: value.whole, numerator: value.fractionNumerator, denominator: value.denominator};

/** Keep the original factor notation and classify relations on the factors used in the task. */
export function productNumberLabels(row: FractionProductOperands, contract: FractionProductContract) {
    const {multiplier, quantity} = row;
    const a = multiplier.form === 'mixed' ? multiplier.improperNumerator : multiplier.numerator;
    const q = quantity.form === 'mixed' ? quantity.improperNumerator : quantity.numerator;
    const b = multiplier.denominator, c = quantity.denominator;
    const factors = [operand(multiplier), operand(quantity)];
    const quantities = [...factors, written(a * q, b * c), written(b, 1), written(a, 1)];
    if (contract === 'derivation') {
        quantities.push(written(q, b * c), written(a * q, c), written(a, b));
        // Both calculation orders use q/c and (a*q)/c as written, without reduction.
        // Whole q runs from 1 through 6, and the scaled quantity can reach 102.
        const scaled = a * q;
        const roles = c === 1 ? [Scope.IntegerDividend, Scope.SingleDigitDividend,
            ...(scaled < 10 ? [] : [scaled < 100 ? Scope.TwoDigitDividend : Scope.ThreeDigitDividend]),
            ...operandWidthLabels([q, b], [a, q], [scaled, b])] : [Scope.FractionDividend];
        return [...requiredNumberLabels(quantities, [factors]), ...roles];
    }
    // The story gives q/c and the equation uses a/b × q/c, including for mixed factors.
    const equationFactors = [written(a, b), written(q, c)];
    return requiredNumberLabels([...quantities, ...equationFactors], [equationFactors]);
}

function choices(contract: FractionProductContract) {
    return fractionProductProfiles.flatMap(shape => {
        const ranges = fractionProductUpperBounds(contract, shape);
        return ranges.flatMap(upper => partitionNumberDomain(shape, upper,
            fractionProductDomain(contract, shape, createCanonicalNumericRange(upper)),
            row => productNumberLabels(row, contract), shapes[shape], ranges.length));
    });
}

export const productNumberProfiles = {derivation: choices('derivation'), relation: choices('relation')};

export const originalProductOperandForm: GeneratorCompatibilityRule = {
    id: 'fraction-product-original-operand-form',
    dependencies: [{scope: 'target', label: Scope.FractionNumbers}, {scope: 'target', label: Scope.MixedNumbers},
        {scope: 'generator', label: Scope.MixedNumbers}],
    predicate: labels => !(labels.exact('target', Scope.FractionNumbers) && !labels.exact('target', Scope.MixedNumbers)
        && labels.exact('generator', Scope.MixedNumbers))
};

export function productNumberRestrictions(contract: FractionProductContract): LabelChoiceRestriction[] {
    const profiles = productNumberProfiles[contract];
    return [
        // Explaining the two orders still assesses a product. A quotient alone is a different task.
        {whenAll: [Area.Division], whenNone: [Area.Multiplication], alternatives: []},
        // Integer partition counts cannot make a fractional product an integer arithmetic fact.
        {relation: 'capability', whenAll: [Scope.IntegerNumbers], whenNone: [Scope.FractionNumbers,
            Area.FractionNumeratorInterpretation, Area.FractionDenominatorInterpretation], alternatives: []},
        {whenAll: [Scope.FractionNumbers], whenNone: [Scope.MixedNumbers],
            alternatives: profiles.filter(({value}) => value.shape !== 'mixed-equation').map(({labels}) => labels)},
        ...[Scope.ProperFractions, Scope.ImproperFractions].map(magnitude => ({
            whenAll: [magnitude], whenNone: [magnitude === Scope.ProperFractions ? Scope.ImproperFractions : Scope.ProperFractions],
            alternatives: profiles.filter(({value}) => value.shape.endsWith('-proper') === (magnitude === Scope.ProperFractions))
                .map(({labels}) => labels)
        }))
    ];
}
