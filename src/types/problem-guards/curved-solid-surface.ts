import type {CylinderSurfaceProblem} from '../curved-solid-surface-problems.ts';
import {isRecord, isSafeInteger} from './values.ts';

const positiveInteger = (value: unknown): value is number => isSafeInteger(value) && value > 0;

export function isCylinderSurfaceProblem(value: unknown): value is CylinderSurfaceProblem {
    if (!isRecord(value) || value.kind !== 'curved-solid-surface-relations' || value.solid !== 'cylinder' || value.unit !== 'cm') {
        return false;
    }
    const {radius, height, circumferencePiCoefficient, diskAreaPiCoefficient, lateralAreaPiCoefficient, surfaceAreaPiCoefficient} = value;
    if (!positiveInteger(radius) || !positiveInteger(height) || !positiveInteger(circumferencePiCoefficient)
        || !positiveInteger(diskAreaPiCoefficient) || !positiveInteger(lateralAreaPiCoefficient)
        || !positiveInteger(surfaceAreaPiCoefficient)) return false;

    const r = BigInt(radius);
    const width = BigInt(circumferencePiCoefficient);
    const disk = BigInt(diskAreaPiCoefficient);
    const lateral = BigInt(lateralAreaPiCoefficient);
    return width === 2n * r && disk === r * r && lateral === width * BigInt(height)
        && BigInt(surfaceAreaPiCoefficient) === lateral + 2n * disk;
}
