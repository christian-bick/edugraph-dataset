import type {Matrix} from './matrix-problems.ts';
import type {MatrixProductProblem} from './matrix-product-problems.ts';
import {isIntegerMatrix} from './problem-guards/matrix.ts';

/** Every integer term and output entry remains exactly representable in the serialized evidence. */
export function integerMatrixProduct(left: Matrix, right: Matrix): MatrixProductProblem {
    if (!isIntegerMatrix(left) || !isIntegerMatrix(right) || left[0]!.length !== right.length) {
        throw new RangeError('Expected conformable rectangular integer matrices.');
    }
    const terms = left.map(row => right[0]!.map((_, j) => row.map((a, k) => {
        const n = a * right[k]![j]! || 0;
        if (!Number.isSafeInteger(n)) throw new RangeError('An integer dot-product term exceeds the exact range.');
        return n;
    })));
    const result = terms.map(row => row.map(cell => {
        const total = Number(cell.reduce((sum, n) => sum + BigInt(n), 0n));
        if (!Number.isSafeInteger(total)) throw new RangeError('An integer matrix entry exceeds the exact range.');
        return total;
    }));
    return {left, right, terms, result};
}
