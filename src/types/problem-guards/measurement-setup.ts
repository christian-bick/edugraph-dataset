import type {MeasurementSetupProblem} from '../problems.ts';
import {isDenseArray, isRecord, isSafeInteger} from './values.ts';

const isPositive = (value: unknown): value is number => isSafeInteger(value) && value > 0;
const isNonnegative = (value: unknown): value is number => isSafeInteger(value) && value >= 0;

function isClockInterval(value: unknown): value is [number, number] {
    if (!isDenseArray(value) || value.length !== 2) return false;
    const [start, end] = value;
    return isNonnegative(start) && isNonnegative(end) && start < end && end < 24 * 60;
}

function isClockSetup(value: Record<string, unknown>, valid: unknown, alternate: unknown): boolean {
    const {eventMinutes} = value;
    if (!isClockInterval(eventMinutes) || !isClockInterval(valid) || !isClockInterval(alternate)) return false;
    const [start, end] = eventMinutes;
    return valid[0] === start && valid[1] === end &&
        ((alternate[0] < start && alternate[1] === end) || (alternate[0] === start && alternate[1] > end));
}

function isLengthSetup(value: Record<string, unknown>, valid: Record<string, unknown>,
    alternate: Record<string, unknown>, field: 'startCentimetres' | 'slackCentimetres'): boolean {
    const {lengthCentimetres, scaleLengthCentimetres} = value;
    return isPositive(lengthCentimetres) && isPositive(scaleLengthCentimetres) && Object.is(valid[field], 0)
        && isPositive(alternate[field]) && alternate[field] <= scaleLengthCentimetres - lengthCentimetres;
}

export function isMeasurementSetupProblem(value: unknown): value is MeasurementSetupProblem {
    if (!isRecord(value) || value.kind !== 'measurement-setup') return false;
    const {valid, alternate} = value;
    if (value.instrument === 'digital-clock') return isClockSetup(value, valid, alternate);
    if (!isRecord(valid) || !isRecord(alternate)) return false;

    switch (value.instrument) {
        case 'ruler':
            return isLengthSetup(value, valid, alternate, 'startCentimetres');
        case 'tape':
            return isLengthSetup(value, valid, alternate, 'slackCentimetres');
        case 'digital-scale': {
            const {containerGrams, contentsGrams} = value;
            return isPositive(containerGrams) && isPositive(contentsGrams) && isSafeInteger(containerGrams + contentsGrams)
                && Object.is(valid.emptyGrams, 0) && valid.loadedGrams === contentsGrams
                && alternate.emptyGrams === containerGrams && alternate.loadedGrams === containerGrams + contentsGrams;
        }
        case 'measuring-jug': {
            const {capacityLitres, fillLitres} = value;
            return isPositive(capacityLitres) && isPositive(fillLitres) && fillLitres < capacityLitres
                && valid.sightlineMarkLitres === fillLitres && isNonnegative(alternate.sightlineMarkLitres)
                && alternate.sightlineMarkLitres <= capacityLitres && alternate.sightlineMarkLitres !== fillLitres;
        }
        default:
            return false;
    }
}
