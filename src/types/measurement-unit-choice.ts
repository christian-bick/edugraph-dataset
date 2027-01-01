import {euroDenominationPair} from './euro-denomination.ts';
import {poweredConversionPairs, type NumericConversionUnitId} from './numeric-conversion-pairs.ts';

export const unitChoiceScales = {
    length: {largerUnit: 'meter', smallerUnit: 'centimeter', factor: 100},
    duration: {largerUnit: 'hour', smallerUnit: 'minute', factor: 60},
    mass: {largerUnit: 'kilogram', smallerUnit: 'gram', factor: 1_000},
    capacity: {largerUnit: 'liter', smallerUnit: 'milliliter', factor: 1_000},
    price: euroDenominationPair,
    area: poweredConversionPairs['square-meter-square-centimeter'],
    volume: poweredConversionPairs['cubic-meter-cubic-centimeter']
} as const satisfies Record<string, {largerUnit: NumericConversionUnitId; smallerUnit: NumericConversionUnitId; factor: number}>;

export type UnitChoiceScale = keyof typeof unitChoiceScales;
export type UnitChoiceRepeatableKind = 'strips' | 'tiles' | 'cubes';

export type RepeatableUnitChoice = Readonly<{
    kind: 'repeatable-unit-choice';
    sideCentimeters: number;
    available: 'calibrated' | 'matching-pieces';
}> & (
    | Readonly<{piece: 'strips'; extent: Readonly<{columns: number; rows: 1; layers: 1}>}>
    | Readonly<{piece: 'tiles'; extent: Readonly<{columns: number; rows: 2; layers: 1}>}>
    | Readonly<{piece: 'cubes'; extent: Readonly<{columns: 2 | 3; rows: 2; layers: 2}>}>
);

export type ScaledUnitChoice = Readonly<{
    kind: 'scaled-unit-choice';
    scale: UnitChoiceScale;
    smallerCount: number;
}>;

export type TurnUnitChoice = Readonly<{
    kind: 'turn-unit-choice';
    degrees: number;
    display: 'degrees' | 'fraction-of-turn';
}>;

export type MeasurementUnitChoiceProblem = RepeatableUnitChoice | ScaledUnitChoice | TurnUnitChoice;
