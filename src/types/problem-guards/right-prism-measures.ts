import type {RightPrismBase, RightPrismMeasuresProblem} from '../problems.ts';
import {isDenseArray, isRecord, isSafeInteger} from './values.ts';

const positive = (value: unknown): value is number => isSafeInteger(value) && value > 0 && value <= 100;
function basePerimeterEdges(base: RightPrismBase): readonly number[] {
    return base.kind === 'triangle' ? [base.width, base.slant, base.height] : [base.lower, base.slant, base.upper, base.height];
}
function validBase(value: unknown): value is RightPrismBase {
    if (!isRecord(value) || !positive(value.height) || !positive(value.slant)) return false;
    if (value.kind === 'triangle') return positive(value.width) && value.width ** 2 + value.height ** 2 === value.slant ** 2;
    return value.kind === 'trapezoid' && positive(value.lower) && positive(value.upper) && value.lower > value.upper
        && (value.lower - value.upper) ** 2 + value.height ** 2 === value.slant ** 2;
}
export function isRightPrismMeasuresProblem(value: unknown): value is RightPrismMeasuresProblem {
    if (!isRecord(value) || value.kind !== 'right-prism-measures' || !validBase(value.base) || !positive(value.length)
        || (value.unit !== 'cm' && value.unit !== 'm') || !isDenseArray(value.lateralAreas)
        || (value.task !== 'volume' && (value.task !== 'surface' || value.base.kind !== 'trapezoid'))) return false;
    const {base, length, lateralAreas} = value;
    const edges = basePerimeterEdges(base);
    const area = base.height * (base.kind === 'triangle' ? base.width : base.lower + base.upper) / 2;
    return value.baseArea === area && value.volume === area * length && lateralAreas.length === edges.length
        && edges.every((edge, index) => lateralAreas[index] === edge * length)
        && value.surfaceArea === 2 * area + length * edges.reduce((total, side) => total + side, 0);
}
