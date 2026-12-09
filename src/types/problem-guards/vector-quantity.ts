import type {PlaneVector} from '../geometric-vector-pair-problems.ts';
import type {AppliedVectorQuantityProblem, GeometricVectorQuantityProblem, PhysicalVectorKind, PhysicalVectorSymbol, VectorModelContext} from '../vector-quantity-problems.ts';
import {sameStatementEvidence} from './algebra-statement.ts';
import {rationalDivisor} from './signed-rational.ts';
import {isDenseArray, isRecord, isSafeInteger} from './values.ts';

const isPair = (v: unknown): v is PlaneVector => isDenseArray(v) && v.length === 2 && v.every(isSafeInteger);
const isPhysicalKind = (v: unknown): v is PhysicalVectorKind => v === 'velocity' || v === 'displacement' || v === 'force';
const isSymbol = (v: unknown): v is PhysicalVectorSymbol => v === 'u' || v === 'v' || v === 'w';
const isContext = (v: unknown): v is VectorModelContext =>
    v === 'ferry-current' || v === 'aircraft-wind' || v === 'two-pulls' || v === 'hiking-legs';
const nonzero = ([x, y]: PlaneVector) => x !== 0 || y !== 0;
const positive = (v: unknown): v is number => isSafeInteger(v) && v > 0;
function exact(n: bigint): number {
    const result = Number(n);
    if (!isSafeInteger(result)) throw new RangeError('Vector evidence exceeds the exact integer range.');
    return result;
}
function combine(a: PlaneVector, b: PlaneVector, sign: 1n | -1n): PlaneVector {
    return [exact(BigInt(a[0]) + sign * BigInt(b[0])), exact(BigInt(a[1]) + sign * BigInt(b[1]))];
}
/** The sampled cardinal and Pythagorean directions give exact lengths in the stated scale. */
function exactLength([x, y]: PlaneVector): number {
    const squared = BigInt(x) ** 2n + BigInt(y) ** 2n;
    const length = Math.round(Math.sqrt(Number(squared)));
    if (!positive(length) || BigInt(length) ** 2n !== squared) throw new RangeError('A nonzero vector of exact integer length is required.');
    return length;
}

export function geometricVectorQuantity(quantity: PhysicalVectorKind, symbol: PhysicalVectorSymbol,
    initial: PlaneVector, terminal: PlaneVector, unitsPerSquare: number, scalarReading: number): GeometricVectorQuantityProblem {
    if (!isPhysicalKind(quantity) || !isSymbol(symbol) || !isPair(initial) || !isPair(terminal)
        || !positive(unitsPerSquare) || !positive(scalarReading)) throw new RangeError('Check the named quantity, endpoints, scale and scalar reading.');
    const components = combine(terminal, initial, -1n);
    const gridMagnitude = exactLength(components);
    const common = Number(rationalDivisor(BigInt(components[0]), BigInt(Math.abs(components[1]))));
    const heading: PlaneVector = [components[0] / common, components[1] / common];
    return {quantity, symbol, initial, terminal, components, heading, gridMagnitude, unitsPerSquare,
        physicalMagnitude: exact(BigInt(unitsPerSquare) * BigInt(gridMagnitude)), scalarReading};
}

export function isGeometricVectorQuantity(value: unknown): value is GeometricVectorQuantityProblem {
    if (!isRecord(value) || !isPhysicalKind(value.quantity) || !isSymbol(value.symbol) || !isPair(value.initial) || !isPair(value.terminal)
        || !positive(value.unitsPerSquare) || !positive(value.scalarReading)) return false;
    try {
        return sameStatementEvidence(geometricVectorQuantity(value.quantity, value.symbol, value.initial, value.terminal,
            value.unitsPerSquare, value.scalarReading), value);
    } catch (error) {
        if (error instanceof RangeError) return false;
        throw error;
    }
}

export function appliedVectorQuantity(context: VectorModelContext, known: PlaneVector, contribution: PlaneVector): AppliedVectorQuantityProblem {
    if (!isContext(context) || !isPair(known) || !isPair(contribution) || !nonzero(known) || !nonzero(contribution)) {
        throw new RangeError('A physical situation and two nonzero directed quantities are required.');
    }
    const result = combine(known, contribution, context === 'aircraft-wind' ? -1n : 1n);
    return {context, known, contribution, result, magnitude: exactLength(result)};
}

export function isAppliedVectorQuantity(value: unknown): value is AppliedVectorQuantityProblem {
    if (!isRecord(value) || !isContext(value.context) || !isPair(value.known) || !isPair(value.contribution)) return false;
    try {
        return sameStatementEvidence(appliedVectorQuantity(value.context, value.known, value.contribution), value);
    } catch (error) {
        if (error instanceof RangeError) return false;
        throw error;
    }
}
