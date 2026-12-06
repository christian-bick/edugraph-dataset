import type {TrapezoidAreaDecompositionProblem} from '../problems.ts';
import {isCanonicalSignedRational} from './signed-rational.ts';
import {isDenseArray, isRecord, isSafeInteger} from './values.ts';

const positiveMeasure = (value: unknown): value is number => isSafeInteger(value) && value > 0 && value <= 40;
const equalsHalf = (value: unknown, doubled: number): boolean =>
    isCanonicalSignedRational(value) && 2 * value.numerator === doubled * value.denominator;

export function isTrapezoidAreaDecompositionProblem(value: unknown): value is TrapezoidAreaDecompositionProblem {
    if (!isRecord(value) || value.kind !== 'trapezoid-area-decomposition' || (value.unit !== 'cm' && value.unit !== 'm')
        || !isDenseArray(value.widths) || value.widths.length !== 2 || !value.widths.every(positiveMeasure)
        || !isDenseArray(value.heights) || value.heights.length !== 3 || !value.heights.every(positiveMeasure)
        || !isDenseArray(value.pieceAreas) || value.pieceAreas.length !== 2) return false;
    const [leftWidth, rightWidth] = value.widths;
    const [leftHeight, middleHeight, rightHeight] = value.heights;
    // Both pieces are nonrectangular, and their slanted sides align across the shared cut.
    const leftRise = middleHeight - leftHeight, rightRise = rightHeight - middleHeight;
    if (leftRise === 0 || leftWidth * rightRise !== rightWidth * leftRise) return false;
    const twiceLeftArea = leftWidth * (leftHeight + middleHeight);
    const twiceRightArea = rightWidth * (middleHeight + rightHeight);
    return equalsHalf(value.pieceAreas[0], twiceLeftArea) && equalsHalf(value.pieceAreas[1], twiceRightArea)
        && equalsHalf(value.totalArea, twiceLeftArea + twiceRightArea);
}
