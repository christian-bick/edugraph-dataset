import type {JoinedPrismMeasuresProblem} from '../problems.ts';
import {isDenseArray, isRecord, isSafeInteger} from './values.ts';

const positive = (value: unknown): value is number => isSafeInteger(value) && value > 0 && value <= 100;
const pair = (value: unknown, first: number, second: number): boolean => isDenseArray(value) && value.length === 2 && value[0] === first && value[1] === second;

function totals(data: Record<string, unknown>, firstVolume: number, secondVolume: number, firstSurface: number,
    secondSurface: number, contact: number): boolean {
    return pair(data.componentVolumes, firstVolume, secondVolume) && pair(data.componentSurfaceAreas, firstSurface, secondSurface)
        && data.contactArea === contact && data.totalVolume === firstVolume + secondVolume
        && data.exteriorSurfaceArea === firstSurface + secondSurface - 2 * contact;
}

export function isJoinedPrismMeasuresProblem(data: unknown): data is JoinedPrismMeasuresProblem {
    if (!isRecord(data) || data.kind !== 'joined-prism-measures' || (data.task !== 'volume' && data.task !== 'surface')
        || (data.unit !== 'cm' && data.unit !== 'm')) return false;
    if (data.assembly === 'cubes') {
        // The small cube sits flush on one corner of the large cube's top face.
        const {lowerEdge, upperEdge} = data;
        return positive(lowerEdge) && positive(upperEdge) && upperEdge < lowerEdge
            && totals(data, lowerEdge ** 3, upperEdge ** 3, 6 * lowerEdge ** 2, 6 * upperEdge ** 2, upperEdge ** 2);
    }
    if (data.assembly !== 'triangular-prisms') return false;
    // The triangular bases have disjoint interiors on opposite sides of the common vertical leg.
    // Both are extruded by the same depth, so the join is the rectangle on that leg.
    const {leftWidth, rightWidth, commonHeight, leftSlant, rightSlant, depth} = data;
    if (!positive(leftWidth) || !positive(rightWidth) || !positive(commonHeight) || !positive(leftSlant)
        || !positive(rightSlant) || !positive(depth) || leftWidth ** 2 + commonHeight ** 2 !== leftSlant ** 2
        || rightWidth ** 2 + commonHeight ** 2 !== rightSlant ** 2) return false;
    const leftBase = leftWidth * commonHeight / 2;
    const rightBase = rightWidth * commonHeight / 2;
    const leftSurface = 2 * leftBase + (leftWidth + leftSlant + commonHeight) * depth;
    const rightSurface = 2 * rightBase + (rightWidth + rightSlant + commonHeight) * depth;
    return pair(data.baseAreas, leftBase, rightBase) && totals(data, leftBase * depth, rightBase * depth,
        leftSurface, rightSurface, commonHeight * depth);
}
