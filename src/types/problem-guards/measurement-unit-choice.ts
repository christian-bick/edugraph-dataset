import {unitChoiceScales, type MeasurementUnitChoiceProblem, type RepeatableUnitChoice, type ScaledUnitChoice}
    from '../measurement-unit-choice.ts';
import {isRecord, isSafeInteger} from './values.ts';

export const turnChoiceDegrees = [30, 45, 60, 90, 120, 135, 150, 180, 210, 225, 270, 300] as const;

const isBetween = (value: unknown, min: number, max: number): value is number =>
    isSafeInteger(value) && value >= min && value <= max;

export function repeatableUnitCounts(data: RepeatableUnitChoice) {
    const {extent: {columns, rows, layers}, sideCentimeters, piece} = data;
    const dimension = piece === 'strips' ? 1 : piece === 'tiles' ? 2 : 3;
    const count = columns * rows * layers;
    return {count, standardCount: count * sideCentimeters ** dimension};
}

/** The form accepts exact whole counts, preferring the shorter count when both fit. */
export function compareScaleCounts(data: ScaledUnitChoice) {
    const {factor} = unitChoiceScales[data.scale];
    const wholeLarge = Math.floor(data.smallerCount / factor);
    const exactLarge = data.smallerCount % factor === 0;
    return {wholeLarge, exactLarge, preferred: exactLarge ? 'larger' as const : 'smaller' as const};
}

export function isMeasurementUnitChoiceProblem(value: unknown): value is MeasurementUnitChoiceProblem {
    if (!isRecord(value)) return false;
    switch (value.kind) {
        case 'repeatable-unit-choice': {
            if ((value.available !== 'calibrated' && value.available !== 'matching-pieces') || !isRecord(value.extent)) return false;
            const {columns, rows, layers} = value.extent;
            if (value.piece === 'strips') return isBetween(columns, 6, 9) && rows === 1 && layers === 1 &&
                isBetween(value.sideCentimeters, 4, 6);
            if (value.piece === 'tiles') return isBetween(columns, 3, 4) && rows === 2 && layers === 1 &&
                isBetween(value.sideCentimeters, 2, 3);
            return value.piece === 'cubes' && isBetween(columns, 2, 3) && rows === 2 && layers === 2 && isBetween(value.sideCentimeters, 3, 4);
        }
        case 'scaled-unit-choice': {
            const entry = Object.entries(unitChoiceScales).find(([scale]) => scale === value.scale);
            if (!entry) return false;
            const factor = entry[1].factor;
            const lowerCount = value.scale === 'duration' ? 3 : 2;
            return isBetween(value.smallerCount, lowerCount * factor, 8 * factor - 1);
        }
        case 'turn-unit-choice':
            return turnChoiceDegrees.some(degrees => degrees === value.degrees) &&
                (value.display === 'degrees' || value.display === 'fraction-of-turn');
        default: return false;
    }
}
