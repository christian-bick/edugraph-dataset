import type {PolynomialDivisionProblem, PolynomialDivisionStep} from '../polynomial-division-problems.ts';
import type {PolynomialCoefficients} from '../polynomial-operation-problems.ts';
import {combinePolynomials, isPolynomial} from './polynomial-operation.ts';
import {isDenseArray, isRecord, isSafeInteger} from './values.ts';

const same = (left: PolynomialCoefficients, right: PolynomialCoefficients) =>
    left.length === right.length && left.every((value, i) => value === right[i]);
const degree = (p: PolynomialCoefficients) => p.length === 1 && p[0] === 0 ? -1 : p.length - 1;

function isStep(value: unknown): value is PolynomialDivisionStep {
    return isRecord(value) && isPolynomial(value.before) && isPolynomial(value.after)
        && isPolynomial(value.quotientTerm) && isPolynomial(value.subtrahend);
}

function validDivision(data: unknown): data is PolynomialDivisionProblem {
    if (!isRecord(data) || !isPolynomial(data.dividend) || !isPolynomial(data.divisor)
        || !isPolynomial(data.quotient) || !isPolynomial(data.remainder) || !isRecord(data.linear)
        || !isDenseArray(data.steps) || !data.steps.length || !isDenseArray(data.roots) || !data.roots.length) return false;
    const {dividend, divisor, quotient, remainder, linear} = data;
    if (degree(divisor) < 1 || degree(divisor) > 2 || degree(remainder) >= degree(divisor)
        || !isSafeInteger(linear.input) || !isSafeInteger(linear.valueAtInput) || !isPolynomial(linear.quotient)) return false;
    let remaining = dividend;
    let accumulated: PolynomialCoefficients = [0];
    for (const step of data.steps) {
        if (!isStep(step) || !same(step.before, remaining) || degree(remaining) < degree(divisor)
            || degree(step.quotientTerm) !== degree(remaining) - degree(divisor)
            || step.quotientTerm.slice(0, -1).some(value => value !== 0)
            || !same(step.subtrahend, combinePolynomials(divisor, step.quotientTerm, 'product'))
            || !same(step.after, combinePolynomials(step.before, step.subtrahend, 'difference'))
            || degree(step.after) >= degree(remaining)) return false;
        accumulated = combinePolynomials(accumulated, step.quotientTerm, 'sum');
        remaining = step.after;
    }
    if (!same(remaining, remainder) || !same(accumulated, quotient)) return false;
    let factored: PolynomialCoefficients = [divisor[divisor.length - 1]];
    const roots = new Set<number>();
    for (const root of data.roots) {
        if (!isRecord(root) || !isSafeInteger(root.value) || roots.has(root.value)
            || (root.multiplicity !== 1 && root.multiplicity !== 2)) return false;
        roots.add(root.value);
        for (let i = 0; i < root.multiplicity; i++) factored = combinePolynomials(factored, [-root.value, 1], 'product');
    }
    const linearProduct = combinePolynomials([-linear.input, 1], linear.quotient, 'product');
    return same(factored, divisor) && same(dividend, combinePolynomials(linearProduct, [linear.valueAtInput], 'sum'));
}

export function isPolynomialDivision(data: unknown): data is PolynomialDivisionProblem {
    try {
        return validDivision(data);
    } catch (error) {
        if (error instanceof RangeError) return false;
        throw error;
    }
}
