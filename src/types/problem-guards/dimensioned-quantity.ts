import type {DimensionedQuantityModelProblem} from '../dimensioned-quantity-problems.ts';
import {isRecord} from './values.ts';

const isQuantity = (value: unknown): value is number =>
    typeof value === 'number' && value > 0 && Number.isSafeInteger(2 * value);

/** Check the unit conversion and both linked equations, including the final amount. */
export function isDimensionedQuantityModel(data: unknown): data is DimensionedQuantityModelProblem {
    if (!isRecord(data)) return false;
    if (data.kind === 'paint-cost') {
        const area = data.recordedArea;
        if (!isRecord(area) || !isQuantity(area.value) || !isQuantity(data.areaSquareMetres)
            || !isQuantity(data.coverageSquareMetresPerLitre) || !isQuantity(data.paintLitres)
            || !isQuantity(data.priceDollarsPerLitre) || !isQuantity(data.costDollars)) return false;
        const factor = data.recordedUnitsPerModelUnit;
        return ((area.unit === 'dm²' && factor === 100) || (area.unit === 'm²' && factor === 1))
            && area.value === factor * data.areaSquareMetres
            && data.paintLitres * data.coverageSquareMetresPerLitre === data.areaSquareMetres
            && data.paintLitres * data.priceDollarsPerLitre === data.costDollars;
    }
    if (data.kind === 'trip-fare') {
        const distance = data.recordedDistance;
        if (!isRecord(distance) || !isQuantity(distance.value) || !isQuantity(data.distanceKilometres)
            || !isQuantity(data.rateDollarsPerKilometre) || !isQuantity(data.distanceChargeDollars)
            || !isQuantity(data.fixedChargeDollars) || !isQuantity(data.fareDollars)) return false;
        const factor = data.recordedUnitsPerModelUnit;
        return ((distance.unit === 'm' && factor === 1000) || (distance.unit === 'km' && factor === 1))
            && distance.value === factor * data.distanceKilometres
            && data.distanceKilometres * data.rateDollarsPerKilometre === data.distanceChargeDollars
            && data.distanceChargeDollars + data.fixedChargeDollars === data.fareDollars;
    }
    return false;
}
