import type {BinomialExpansionProblem} from '../binomial-expansion-problems.ts';
import {isDenseArray, isRecord, isSafeInteger} from './values.ts';

/** The middle coefficient of row 57 already exceeds the safe integer range. */
const largestExactRow = 56;

export function binomialTerms(power: number, first: number, second: number): BinomialExpansionProblem['terms'] {
    if (!isSafeInteger(power) || power < 1 || power > largestExactRow || !isSafeInteger(first) || !isSafeInteger(second)
        || first === 0 || second === 0) throw new RangeError('Expected a positive exact row and two nonzero integer factors.');
    let choose = 1n;
    return Array.from({length: power + 1}, (_, index) => {
        const firstExponent = power - index;
        const coefficient = Number(choose * BigInt(first) ** BigInt(firstExponent) * BigInt(second) ** BigInt(index));
        if (!isSafeInteger(coefficient)) throw new RangeError('Expanded coefficients exceed the safe integer range.');
        const term = {index, firstExponent, secondExponent: index, binomialCoefficient: Number(choose), coefficient};
        choose = choose * BigInt(firstExponent) / BigInt(index + 1);
        return term;
    });
}

export function isBinomialExpansion(data: unknown): data is BinomialExpansionProblem {
    if (!isRecord(data) || !isSafeInteger(data.power) || data.power < 1 || data.power > largestExactRow
        || !isRecord(data.first) || data.first.symbol !== 'x' || !isSafeInteger(data.first.coefficient) || data.first.coefficient === 0
        || !isRecord(data.second) || data.second.symbol !== 'y' || !isSafeInteger(data.second.coefficient) || data.second.coefficient === 0
        || !isDenseArray(data.terms) || data.terms.length !== data.power + 1) return false;
    const power = data.power;
    const a = BigInt(data.first.coefficient), b = BigInt(data.second.coefficient);
    let previous = 1n;
    return data.terms.every((term, k) => {
        if (!isRecord(term) || term.index !== k || term.firstExponent !== power - k || term.secondExponent !== k
            || !isSafeInteger(term.binomialCoefficient) || !isSafeInteger(term.coefficient)) return false;
        const choose = BigInt(term.binomialCoefficient);
        const valid = k === 0 ? choose === 1n : choose * BigInt(k) === previous * BigInt(power - k + 1);
        previous = choose;
        return valid && BigInt(term.coefficient) === choose * a ** BigInt(power - k) * b ** BigInt(k);
    });
}
