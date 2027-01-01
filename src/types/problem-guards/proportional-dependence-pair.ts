import type {ProportionalDependencePairProblem} from '../proportional-dependence-pair.ts';
import {isDenseArray, isRecord, isSafeInteger} from './values.ts';

const positive = (value: unknown): value is number => isSafeInteger(value) && value > 0 && value <= 100;

export function isProportionalDependencePair(data: unknown): data is ProportionalDependencePairProblem {
    if (!isRecord(data) || data.kind !== 'proportional-dependence-pair' || typeof data.inverseFirst !== 'boolean'
        || !isRecord(data.direct) || !isRecord(data.inverse)) return false;
    const {rate, rows: directRows} = data.direct;
    const {product, rows: inverseRows} = data.inverse;
    if (!positive(rate) || !positive(product) || !isDenseArray(directRows) || !isDenseArray(inverseRows)
        || directRows.length !== 3 || inverseRows.length !== 3) return false;
    let previous = 0;
    return directRows.every((row, index) => {
        const inverse = inverseRows[index];
        if (!isDenseArray(row) || !isDenseArray(inverse) || row.length !== 2 || inverse.length !== 2) return false;
        const [input, output] = row;
        if (!positive(input) || input <= previous || !positive(output) || inverse[0] !== input || !positive(inverse[1])) return false;
        previous = input;
        return input * rate === output && input * inverse[1] === product;
    });
}
