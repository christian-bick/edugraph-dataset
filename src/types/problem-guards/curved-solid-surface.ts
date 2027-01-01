import type {ConeSurfaceProblem, CylinderSurfaceProblem, SphereSurfaceProblem} from '../curved-solid-surface-problems.ts';
import {isRecord, isSafeInteger} from './values.ts';

const positiveInteger = (value: unknown): value is number => isSafeInteger(value) && value > 0;

export function isConeOrSphereSurface(value: unknown): value is ConeSurfaceProblem | SphereSurfaceProblem {
    if (!isRecord(value) || value.kind !== 'curved-solid-surface-relations' || value.unit !== 'cm'
        || !positiveInteger(value.radius) || !positiveInteger(value.surfaceAreaPiCoefficient)) return false;
    const r = BigInt(value.radius);
    if (value.solid === 'sphere') {
        return positiveInteger(value.greatDiskAreaPiCoefficient) && BigInt(value.greatDiskAreaPiCoefficient) === r * r
            && BigInt(value.surfaceAreaPiCoefficient) === 4n * r * r;
    }
    if (value.solid !== 'cone' || !positiveInteger(value.height) || !positiveInteger(value.slantHeight)
        || !positiveInteger(value.diskAreaPiCoefficient) || !positiveInteger(value.lateralAreaPiCoefficient)) return false;
    const h = BigInt(value.height), s = BigInt(value.slantHeight), lateral = BigInt(value.lateralAreaPiCoefficient);
    return s * s === r * r + h * h && BigInt(value.diskAreaPiCoefficient) === r * r
        && lateral === r * s && BigInt(value.surfaceAreaPiCoefficient) === r * r + lateral;
}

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
