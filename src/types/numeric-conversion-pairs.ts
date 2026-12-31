import type {EuroDenominationPair, MeasurementConversionPair} from './problems.ts';

/** Exact powered relationships derived from 1 meter = 100 centimeters. */
export const poweredConversionPairs = Object.freeze({
    'square-meter-square-centimeter': Object.freeze({
        id: 'square-meter-square-centimeter', quantityKind: 'area', scalingKind: 'magnitude',
        largerUnit: 'square-meter', smallerUnit: 'square-centimeter', dimension: 2, linearFactor: 100, factor: 10_000
    }),
    'cubic-meter-cubic-centimeter': Object.freeze({
        id: 'cubic-meter-cubic-centimeter', quantityKind: 'solid-volume', scalingKind: 'magnitude',
        largerUnit: 'cubic-meter', smallerUnit: 'cubic-centimeter', dimension: 3, linearFactor: 100, factor: 1_000_000
    })
} as const);

export type PoweredConversionPair = typeof poweredConversionPairs[keyof typeof poweredConversionPairs];
export type NumericConversionPair = MeasurementConversionPair | EuroDenominationPair | PoweredConversionPair;
export type NumericConversionPairId = NumericConversionPair['id'];
export type NumericConversionUnitId = NumericConversionPair['largerUnit' | 'smallerUnit'];

export function isPoweredConversionPair(pair: NumericConversionPair): pair is PoweredConversionPair {
    return pair.id === 'square-meter-square-centimeter' || pair.id === 'cubic-meter-cubic-centimeter';
}
