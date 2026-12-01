import {Scope} from 'edugraph-ts/generated';
import {finalizeAnnotationLabels} from './final-annotations.ts';

/** Owner-selected mathematical quantities, in the notation the task requires. */
export type RequiredNumberQuantity =
    | {readonly form: 'integer'; readonly value: number}
    | {readonly form: 'fraction'; readonly numerator: number; readonly denominator: number}
    | {readonly form: 'mixed'; readonly whole: number; readonly numerator: number; readonly denominator: number}
    | {readonly form: 'decimal'; readonly scaledInteger: number; readonly decimalPlaces: number};

type FractionQuantity = Extract<RequiredNumberQuantity, {form: 'fraction' | 'mixed'}>;

const denominatorLabels = new Map<number, string>([
    [2, Scope.HalfFractions], [3, Scope.ThirdFractions], [4, Scope.QuarterFractions],
    [6, Scope.SixthFractions], [8, Scope.EighthFractions], [10, Scope.TenthFractions]
]);

function assertQuantity(quantity: RequiredNumberQuantity): void {
    if (!quantity || typeof quantity !== 'object') throw new Error('Required quantities must be explicit number records.');
    if (quantity.form === 'integer') {
        if (!Number.isSafeInteger(quantity.value)) throw new Error('Integer quantities require a safe integer.');
    } else if (quantity.form === 'decimal') {
        if (!Number.isSafeInteger(quantity.scaledInteger) || !Number.isSafeInteger(quantity.decimalPlaces)
            || quantity.decimalPlaces < 1 || quantity.decimalPlaces > 15) {
            throw new Error('Decimal quantities require a safe scaled integer and 1–15 displayed places.');
        }
    } else if (quantity.form === 'fraction' || quantity.form === 'mixed') {
        if (!Number.isSafeInteger(quantity.numerator) || !Number.isSafeInteger(quantity.denominator)
            || quantity.denominator <= 0) throw new Error('Fraction quantities require a safe numerator and positive denominator.');
        if (quantity.form === 'mixed' && (!Number.isSafeInteger(quantity.whole) || quantity.whole === 0
            || quantity.numerator <= 0 || quantity.numerator >= quantity.denominator)) {
            throw new Error('Mixed quantities require a nonzero whole and a positive proper fractional part.');
        }
    } else throw new Error('Unknown required quantity notation.');
}

const isFraction = (quantity: RequiredNumberQuantity): quantity is FractionQuantity =>
    quantity.form === 'fraction' || quantity.form === 'mixed';

const quantityKey = (quantity: RequiredNumberQuantity): string => JSON.stringify(quantity.form === 'integer'
    ? [quantity.form, quantity.value] : quantity.form === 'decimal'
        ? [quantity.form, quantity.scaledInteger, quantity.decimalPlaces] : quantity.form === 'mixed'
            ? [quantity.form, quantity.whole, quantity.numerator, quantity.denominator]
            : [quantity.form, quantity.numerator, quantity.denominator]);


/**
 * Classify an explicit owner quantity contract for pre-generation domain partitions and tests.
 * This is not payload inference: callers select required quantities and assessed operand groups.
 * Written fractions are never reduced, and mixed components are not separate quantities.
 * Common numerator/denominator claims imply RelatedFractions; unlike denominators alone do not.
 * Completeness is relative to these approved quantity/notation records. Broader mathematical
 * domain claims, including RationalNumbers, remain owner-authored rather than added merely
 * because a value belongs to that set. Complex/irrational records are not supported.
 * Divisibility is a different ontology family: parity and prime/multiple claims are not inferred.
 */
export function requiredNumberLabels(
    quantities: readonly RequiredNumberQuantity[],
    operandGroups: readonly (readonly RequiredNumberQuantity[])[] = []
): string[] {
    const labels: string[] = [];
    let decimalPlaces = 0;
    for (const quantity of quantities) {
        assertQuantity(quantity);
        if (quantity.form === 'integer') labels.push(Scope.IntegerNumbers);
        else if (quantity.form === 'decimal') {
            decimalPlaces = Math.max(decimalPlaces, quantity.decimalPlaces);
            if (quantity.scaledInteger % 10 ** quantity.decimalPlaces === 0) labels.push(Scope.IntegerNumbers);
        } else {
            const denominatorLabel = denominatorLabels.get(quantity.denominator);
            if (denominatorLabel) labels.push(denominatorLabel);
            if (quantity.form === 'mixed') labels.push(Scope.MixedNumbers);
            else {
                if (quantity.numerator % quantity.denominator === 0) labels.push(Scope.IntegerNumbers);
                if (Math.abs(quantity.numerator) >= quantity.denominator) labels.push(Scope.ImproperFractions);
                else if (quantity.numerator === 1) labels.push(Scope.UnitFractions);
                else if (quantity.numerator > 1) labels.push(Scope.NonUnitFractions);
                else labels.push(Scope.ProperFractions);
            }
        }
    }
    if (decimalPlaces) labels.push(decimalPlaces <= 1 ? Scope.TenthDecimals
        : decimalPlaces <= 2 ? Scope.HundredthDecimals
        : decimalPlaces <= 3 ? Scope.ThousandthDecimals : Scope.DecimalNumbers);
    const required = new Set(quantities.map(quantityKey));
    for (const operands of operandGroups) {
        operands.forEach(assertQuantity);
        if (operands.some(quantity => !required.has(quantityKey(quantity)))) {
            throw new Error('Every assessed operand must be explicitly present in the required quantity contract.');
        }
        const fractions = operands.filter(isFraction);
        if (fractions.length < 2) continue;
        if (fractions.every(value => value.numerator === fractions[0]!.numerator)) labels.push(Scope.CommonNumerator);
        if (fractions.every(value => value.denominator === fractions[0]!.denominator)) labels.push(Scope.CommonDenominator);
        else labels.push(Scope.UnlikeDenominators);
    }
    return finalizeAnnotationLabels(labels);
}
