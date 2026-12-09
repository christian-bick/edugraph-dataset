import type {PolynomialCoefficients} from '../polynomial-operation-problems.ts';
import type {RationalExpressionOperand, RationalExpressionOperationProblem, RationalExpressionResult, RationalOperation, SplitMonicPolynomial} from '../rational-expression-operation-problems.ts';
import {combinePolynomials, isPolynomial} from './polynomial-operation.ts';
import {isDenseArray, isRecord, isSafeInteger} from './values.ts';

const same = (left: readonly number[], right: readonly number[]) =>
    left.length === right.length && left.every((value, i) => value === right[i]);
const product = (left: PolynomialCoefficients, right: PolynomialCoefficients) => combinePolynomials(left, right, 'product');
const distinct = (roots: readonly number[]) => [...new Set(roots)].sort((a, b) => a - b);

export function splitPolynomial(roots: readonly number[]): SplitMonicPolynomial {
    const coefficients = roots.reduce<PolynomialCoefficients>((p, root) => product(p, [root === 0 ? 0 : -root, 1]), [1]);
    return {roots, coefficients};
}

function exact(value: bigint): number {
    const result = Number(value);
    if (!isSafeInteger(result)) throw new RangeError('Polynomial evidence exceeds the safe integer range.');
    return result;
}

export function evaluatePolynomialAt(p: PolynomialCoefficients, input: number): number {
    return exact(p.reduceRight((sum, coefficient) => sum * BigInt(input) + BigInt(coefficient), 0n));
}

/** Remove occurrences already present in the other factorization, respecting multiplicity. */
function extraRoots(roots: readonly number[], covered: readonly number[]) {
    const available = [...covered];
    return roots.filter(root => {
        const index = available.indexOf(root);
        if (index < 0) return true;
        available.splice(index, 1);
        return false;
    });
}

function removeLinearFactor(p: PolynomialCoefficients, root: number): PolynomialCoefficients {
    if (p.length === 1) return [0]; // Only called on a zero polynomial or a verified root.
    const quotient = Array<number>(p.length - 1);
    let coefficient = 0n;
    for (let i = p.length - 1; i >= 1; i--) {
        coefficient = BigInt(p[i]) + BigInt(root) * coefficient;
        quotient[i - 1] = exact(coefficient);
    }
    return quotient as [number, ...number[]];
}

function reduce(rawNumerator: PolynomialCoefficients, denominatorRoots: readonly number[], excludedInputs: readonly number[]): RationalExpressionResult {
    let numerator = rawNumerator;
    const cancelled: number[] = [];
    const kept: number[] = [];
    for (const root of denominatorRoots) {
        if (evaluatePolynomialAt(numerator, root) === 0) {
            numerator = removeLinearFactor(numerator, root);
            cancelled.push(root);
        } else kept.push(root);
    }
    return {rawNumerator, rawDenominator: splitPolynomial(denominatorRoots).coefficients, numerator,
        denominator: splitPolynomial(kept).coefficients, cancelled: splitPolynomial(cancelled).coefficients, excludedInputs};
}

/** Construct the four exact field operations and retain each operation's pointwise input restrictions. */
export function rationalExpressionOperations(left: RationalExpressionOperand, right: RationalExpressionOperand) {
    const a = left.numerator.coefficients;
    const c = right.numerator.coefficients, d = right.denominator.coefficients;
    const bRoots = left.denominator.roots, dRoots = right.denominator.roots;
    const lcmRoots = [...bRoots, ...extraRoots(dRoots, bRoots)];
    const rightNumerator = product(c, splitPolynomial(extraRoots(bRoots, dRoots)).coefficients);
    const common = {
        denominator: splitPolynomial(lcmRoots).coefficients,
        leftNumerator: product(a, splitPolynomial(extraRoots(dRoots, bRoots)).coefficients),
        rightNumerator, negatedRightNumerator: product([-1], rightNumerator)
    };
    const excluded = distinct([...bRoots, ...dRoots]);
    const results = {
        sum: reduce(combinePolynomials(common.leftNumerator, common.rightNumerator, 'sum'), lcmRoots, excluded),
        difference: reduce(combinePolynomials(common.leftNumerator, common.rightNumerator, 'difference'), lcmRoots, excluded),
        product: reduce(product(a, c), [...bRoots, ...dRoots], excluded),
        quotient: reduce(product(a, d), [...bRoots, ...right.numerator.roots], distinct([...excluded, ...right.numerator.roots]))
    };
    return {common, results};
}

function isSplit(value: unknown): value is SplitMonicPolynomial {
    return isRecord(value) && isDenseArray(value.roots) && value.roots.every(isSafeInteger)
        && isPolynomial(value.coefficients) && same(value.coefficients, splitPolynomial(value.roots).coefficients);
}
function isOperand(value: unknown): value is RationalExpressionOperand {
    return isRecord(value) && isSplit(value.numerator) && isSplit(value.denominator) && value.denominator.roots.length > 0;
}
const operations: readonly RationalOperation[] = ['sum', 'difference', 'product', 'quotient'];

export function isRationalExpressionOperation(data: unknown): data is RationalExpressionOperationProblem {
    try {
        if (!isRecord(data) || !isOperand(data.left) || !isOperand(data.right)
            || !operations.some(operation => operation === data.operation) || !isRecord(data.results)
            || !isRecord(data.common) || !isRecord(data.example) || !isSafeInteger(data.example.input)) return false;
        const poles = [...data.left.denominator.roots, ...data.right.denominator.roots];
        if (!data.right.numerator.roots.some(root => !poles.includes(root))) return false;
        const expected = rationalExpressionOperations(data.left, data.right);
        const {common, results, example} = data;
        for (const key of ['denominator', 'leftNumerator', 'rightNumerator', 'negatedRightNumerator'] as const) {
            if (!isPolynomial(common[key]) || !same(common[key], expected.common[key])) return false;
        }
        for (const operation of operations) {
            const result = results[operation], check = expected.results[operation];
            if (!isRecord(result) || !isDenseArray(result.excludedInputs) || !result.excludedInputs.every(isSafeInteger)
                || !same(result.excludedInputs, check.excludedInputs)) return false;
            for (const key of ['rawNumerator', 'rawDenominator', 'numerator', 'denominator', 'cancelled'] as const) {
                if (!isPolynomial(result[key]) || !same(result[key], check[key])) return false;
            }
        }
        const input = data.example.input;
        return !expected.results.quotient.excludedInputs.includes(input) && (['left', 'right'] as const).every(side => {
            const pair = example[side];
            const operand = data[side] as RationalExpressionOperand;
            return isDenseArray(pair) && pair.length === 2 && pair.every(isSafeInteger)
                && pair[0] === evaluatePolynomialAt(operand.numerator.coefficients, input)
                && pair[1] === evaluatePolynomialAt(operand.denominator.coefficients, input);
        });
    } catch (error) {
        if (error instanceof RangeError) return false;
        throw error;
    }
}
