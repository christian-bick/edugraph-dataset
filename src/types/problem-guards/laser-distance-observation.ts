import type {LaserDecimalPlaces, LaserDistanceObservationProblem, LaserReferencePoint} from '../laser-distance-observation.ts';
import {isRecord, isSafeInteger} from './values.ts';

export const laserDisplayStepMm = (decimalPlaces: LaserDecimalPlaces): number => decimalPlaces === 2 ? 10 : 1;

/** The rear-reference setting includes the instrument body; rounding takes place only after selecting the reference. */
export function laserReadingMm(
    lensToTargetMm: number,
    bodyLengthMm: number,
    referencePoint: LaserReferencePoint,
    decimalPlaces: LaserDecimalPlaces
): number {
    const distance = lensToTargetMm + (referencePoint === 'rear' ? bodyLengthMm : 0);
    const step = laserDisplayStepMm(decimalPlaces);
    return Math.floor((distance + step / 2) / step) * step;
}

export function isLaserDistanceObservationProblem(value: unknown): value is LaserDistanceObservationProblem {
    if (!isRecord(value) || value.kind !== 'laser-distance-observation') return false;
    const {referencePoint, bodyLengthMm, lensToTargetMm, reading} = value;
    if ((referencePoint !== 'front' && referencePoint !== 'rear')
        || !isSafeInteger(bodyLengthMm) || bodyLengthMm < 80 || bodyLengthMm > 220
        || !isSafeInteger(lensToTargetMm) || lensToTargetMm <= 0
        || !isRecord(reading) || reading.unit !== 'm'
        || (reading.decimalPlaces !== 2 && reading.decimalPlaces !== 3)
        || !isSafeInteger(reading.millimetres) || reading.millimetres <= 5000 || reading.millimetres > 10000) return false;
    return reading.millimetres === laserReadingMm(lensToTargetMm, bodyLengthMm, referencePoint, reading.decimalPlaces);
}
