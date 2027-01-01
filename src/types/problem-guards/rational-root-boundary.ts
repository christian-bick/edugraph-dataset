import type {RationalRootBoundaryProblem} from '../rational-root-boundary.ts';
import {isDenseArray, isRecord} from './values.ts';

function isSquareEvidence(value: unknown): value is {root: number; area: number} {
    return isRecord(value) && typeof value.root === 'number' && typeof value.area === 'number'
        && Number.isSafeInteger(value.root) && Number.isSafeInteger(value.area)
        && value.root >= 1 && value.area === value.root ** 2;
}

export function isRationalRootBoundaryProblem(value: unknown): value is RationalRootBoundaryProblem {
    if (!isRecord(value) || value.kind !== 'rational-root-boundary' || typeof value.radicand !== 'number'
        || !Number.isSafeInteger(value.radicand) || !isDenseArray(value.neighboringSquares)
        || value.neighboringSquares.length !== 2 || !value.neighboringSquares.every(isSquareEvidence)) return false;
    const [below, above] = value.neighboringSquares;
    return above!.root === below!.root + 1 && below!.area < value.radicand && value.radicand < above!.area;
}
