import type {PlaneCoordinatePair} from '../geometry-problems.ts';
import type {TheoremConstructionProblem} from '../theorem-construction.ts';
import {isDenseArray, isRecord, isSafeInteger} from './values.ts';

const isCoordinate = (value: unknown): value is PlaneCoordinatePair =>
    isDenseArray(value) && value.length === 2 && value.every(component => isSafeInteger(component) && Math.abs(component) <= 12);

export function isTheoremConstruction(value: unknown): value is TheoremConstructionProblem {
    if (!isRecord(value) || value.kind !== 'theorem-construction') return false;
    if (value.theorem === 'pythagoras') {
        const {legs} = value;
        if (!isDenseArray(legs) || legs.length !== 2) return false;
        const [a, b] = legs;
        return isSafeInteger(a) && isSafeInteger(b) && a > 0 && b > 0 && a <= 12 && b <= 12
            && value.targetSquared === a ** 2 + b ** 2;
    }
    const {factor, original} = value;
    if (value.theorem !== 'similarity' || (factor !== .5 && factor !== 1.5 && factor !== 2)
        || !isDenseArray(original) || original.length !== 3 || !original.every(isCoordinate)) return false;
    const [[x, y], [a, b], [c, d]] = [original[0]!, original[1]!, original[2]!];
    return (a - x) * (d - y) !== (c - x) * (b - y);
}
