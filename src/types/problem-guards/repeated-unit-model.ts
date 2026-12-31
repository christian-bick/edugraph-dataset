import type {RepeatedUnitModelProblem} from '../repeated-unit-model.ts';
import {isRecord, isSafeInteger} from './values.ts';

export function isRepeatedUnitModel(data: unknown): data is RepeatedUnitModelProblem {
    if (!isRecord(data) || data.kind !== 'repeated-unit-model') return false;
    const {dimension, columns, rows, layers, unitSize, count, measure} = data;
    if (!isSafeInteger(columns) || columns < 2 || columns > 7 || !isSafeInteger(rows) || rows < 1 || rows > 4
        || !isSafeInteger(layers) || layers < 1 || layers > 3 || !isSafeInteger(unitSize) || unitSize < 2 || unitSize > 9
        || count !== columns * rows * layers || measure !== count * unitSize) return false;
    if (dimension === 'length') return rows === 1 && layers === 1;
    if (dimension === 'area') return rows > 1 && layers === 1;
    return dimension === 'volume' && rows > 1 && layers > 1;
}
