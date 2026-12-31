import {formatStandardNumeral} from '../../../lib/whole-number-notation.ts';
import {euroDenominationPair} from '../../../types/euro-denomination.ts';
import {
    isPoweredConversionPair,
    type NumericConversionPair,
    type NumericConversionUnitId,
    type PoweredConversionPair,
    poweredConversionPairs
} from '../../../types/numeric-conversion-pairs.ts';
import {
    GenericUnitScaleRelationProblem,
    MeasurementConversionValuesProblem
} from '../../../types/problems.ts';
import {
    getMeasurementUnitPresentation,
    isValidMeasurementConversionPair,
    type MeasurementUnitPresentation
} from '../../helpers/measurement-conversion.ts';

const MAX_DISPLAY_HUNDREDTHS = 1_000_000;
const MAX_POWERED_DISPLAY_HUNDREDTHS = 100_000_000;

const poweredUnits = {
    'square-meter': {singular: 'square meter', plural: 'square meters', symbol: 'm²'},
    'square-centimeter': {singular: 'square centimeter', plural: 'square centimeters', symbol: 'cm²'},
    'cubic-meter': {singular: 'cubic meter', plural: 'cubic meters', symbol: 'm³'},
    'cubic-centimeter': {singular: 'cubic centimeter', plural: 'cubic centimeters', symbol: 'cm³'}
} as const satisfies Record<PoweredConversionPair['largerUnit' | 'smallerUnit'], MeasurementUnitPresentation>;

const isPoweredUnit = (unitId: NumericConversionUnitId): unitId is keyof typeof poweredUnits =>
    Object.hasOwn(poweredUnits, unitId);

export const getNumericConversionUnitPresentation = (unitId: NumericConversionUnitId): MeasurementUnitPresentation =>
    isPoweredUnit(unitId) ? poweredUnits[unitId] : getMeasurementUnitPresentation(unitId);

export const formatConversionHundredths = (hundredths: number, unitId?: NumericConversionUnitId): string => {
    const maximum = unitId && isPoweredUnit(unitId) ? MAX_POWERED_DISPLAY_HUNDREDTHS : MAX_DISPLAY_HUNDREDTHS;
    if (!Number.isSafeInteger(hundredths) || hundredths < 0 || hundredths > maximum) {
        throw new RangeError('Conversion hundredths are outside the supported display range.');
    }
    const whole = formatStandardNumeral(Math.floor(hundredths / 100));
    const fraction = hundredths % 100;
    if (unitId === 'euro') return `${whole}.${String(fraction).padStart(2, '0')}`;
    return fraction === 0
        ? whole
        : `${whole}.${String(fraction).padStart(2, '0').replace(/0$/, '')}`;
};

export const formatConversionMeasurement = (
    hundredths: number,
    unitId: NumericConversionUnitId
): string => {
    const unit = getNumericConversionUnitPresentation(unitId);
    return `${formatConversionHundredths(hundredths, unitId)} ${hundredths === 100 ? unit.singular : unit.plural}`;
};

function isValidNumericConversionPair(pair: NumericConversionPair): boolean {
    if (!pair) return false;
    if (!isPoweredConversionPair(pair) && pair.id !== 'euro-cent') return isValidMeasurementConversionPair(pair);
    const expected = pair.id === 'euro-cent' ? euroDenominationPair : poweredConversionPairs[pair.id];
    return Object.entries(expected).every(([key, value]) => Object.hasOwn(pair, key)
        && (pair as Record<string, unknown>)[key] === value);
}

export const isValidMeasurementConversionValues = (data: MeasurementConversionValuesProblem): boolean => {
    if (!data || !isValidNumericConversionPair(data.pair)) return false;
    const powered = isPoweredConversionPair(data.pair);
    const maximum = powered ? MAX_POWERED_DISPLAY_HUNDREDTHS : MAX_DISPLAY_HUNDREDTHS;
    const examples = data.numericExamples;
    if (!examples || (examples.numberKind !== 'integer' && examples.numberKind !== 'decimal')
        || !Array.isArray(examples.equalities) || examples.equalities.length !== 2) return false;
    if ((powered || data.pair.id === 'euro-cent') && examples.numberKind !== 'decimal') return false;
    const [first, second] = examples.equalities;
    if (!first || !second || first.largerHundredths === second.largerHundredths) return false;

    return examples.equalities.every(equality => {
        if (!Number.isSafeInteger(equality.largerHundredths)
            || !Number.isSafeInteger(equality.smallerHundredths)
            || equality.largerHundredths <= 0
            || equality.smallerHundredths <= 0
            || equality.largerHundredths > maximum
            || equality.smallerHundredths > maximum
            || equality.smallerHundredths !== equality.largerHundredths * data.pair.factor) return false;
        return examples.numberKind === 'integer'
            ? equality.largerHundredths % 100 === 0 && equality.smallerHundredths % 100 === 0
            : equality.largerHundredths % 100 !== 0;
    });
};

export const isValidGenericUnitScaleRelation = (data: GenericUnitScaleRelationProblem): boolean => typeof data === 'object'
    && data !== null && !('kind' in data)
    && Number.isSafeInteger(data.largeUnitCount)
    && data.largeUnitCount >= 3
    && data.largeUnitCount <= 6
    && Number.isSafeInteger(data.unitsPerLarge)
    && data.unitsPerLarge >= 2
    && data.unitsPerLarge <= 3
    && Number.isSafeInteger(data.smallUnitCount)
    && data.smallUnitCount === data.largeUnitCount * data.unitsPerLarge;
