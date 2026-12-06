import type {AlgebraicScalar, DrawingScale, ScaleDrawingCalculationProblem, ScaleDrawingDimensions, ScaleDrawingFigureProblem,
    ScaleDrawingReproductionProblem} from '../problems.ts';
import {compareAffineScalars, equalAffineScalars} from './algebra-affine.ts';
import {isCanonicalSignedRational} from './signed-rational.ts';
import {isRecord} from './values.ts';

const positive = (value: unknown): value is AlgebraicScalar => isCanonicalSignedRational(value) && value.numerator > 0;
function productEquals(first: AlgebraicScalar, second: AlgebraicScalar, result: AlgebraicScalar): boolean {
    return BigInt(first.numerator) * BigInt(second.numerator) * BigInt(result.denominator)
        === BigInt(result.numerator) * BigInt(first.denominator) * BigInt(second.denominator);
}

export function isScaleDrawingCalculationProblem(value: unknown): value is ScaleDrawingCalculationProblem {
    return isScaleDrawingFigureProblem(value) && value.profile !== 'reproduce';
}

export function isScaleDrawingReproductionProblem(value: unknown): value is ScaleDrawingReproductionProblem {
    return isScaleDrawingFigureProblem(value) && value.profile === 'reproduce';
}
function dimensions(value: unknown): value is ScaleDrawingDimensions {
    return isRecord(value) && positive(value.width) && positive(value.height);
}
function fitsGrid(value: ScaleDrawingDimensions): boolean {
    return compareAffineScalars(value.width, {numerator: 16, denominator: 1}) <= 0
        && compareAffineScalars(value.height, {numerator: 12, denominator: 1}) <= 0;
}
function isScale(value: unknown): value is DrawingScale {
    return isRecord(value) && positive(value.drawingLength) && positive(value.actualLength) && positive(value.actualPerDrawingUnit)
        && productEquals(value.drawingLength, value.actualPerDrawingUnit, value.actualLength);
}
function corresponds(drawing: ScaleDrawingDimensions, actual: ScaleDrawingDimensions, factor: AlgebraicScalar): boolean {
    return productEquals(drawing.width, factor, actual.width) && productEquals(drawing.height, factor, actual.height);
}

export function isScaleDrawingFigureProblem(value: unknown): value is ScaleDrawingFigureProblem {
    if (!isRecord(value) || value.kind !== 'scale-drawing-figures'
        || (value.context !== 'park' && value.context !== 'garden' && value.context !== 'courtyard')
        || !dimensions(value.drawing) || !dimensions(value.actual) || !isScale(value.scale)
        || !corresponds(value.drawing, value.actual, value.scale.actualPerDrawingUnit)) return false;

    switch (value.profile) {
        case 'length': return value.measuredSide === 'width' || value.measuredSide === 'height';
        case 'area': return positive(value.drawingArea) && positive(value.areaMultiplier) && positive(value.actualArea)
            && productEquals(value.drawing.width, value.drawing.height, value.drawingArea)
            && productEquals(value.scale.actualPerDrawingUnit, value.scale.actualPerDrawingUnit, value.areaMultiplier)
            && productEquals(value.drawingArea, value.areaMultiplier, value.actualArea);
        case 'reproduce': return isScale(value.newScale) && dimensions(value.newDrawing) && positive(value.drawingMultiplier)
            && !equalAffineScalars(value.scale.actualPerDrawingUnit, value.newScale.actualPerDrawingUnit)
            && fitsGrid(value.drawing) && fitsGrid(value.newDrawing)
            && corresponds(value.newDrawing, value.actual, value.newScale.actualPerDrawingUnit)
            && corresponds(value.drawing, value.newDrawing, value.drawingMultiplier);
        default: return false;
    }
}
