import {random} from '../../lib/random.ts';
import type {AlgebraicScalar, DrawingScale, ScaleDrawingCalculationProblem, ScaleDrawingDimensions, ScaleDrawingFigureProblem,
    ScaleDrawingReproductionProblem} from '../../types/problems.ts';
import {divideAffineScalars, multiplyAffineScalars} from '../algebra/algebra-affine-helpers.ts';
import {makeSignedRational} from '../number/signed-rational-helpers.ts';

const pick = <T>(items: readonly T[]): T => items[Math.floor(random() * items.length)]!;
const contexts = ['park', 'garden', 'courtyard'] as const;
const drawingWidths = [makeSignedRational(4, 1), makeSignedRational(9, 2), makeSignedRational(6, 1), makeSignedRational(8, 1)];
const drawingHeights = [makeSignedRational(2, 1), makeSignedRational(5, 2), makeSignedRational(4, 1), makeSignedRational(5, 1)];
const actualFactors = [makeSignedRational(3, 2), makeSignedRational(2, 1), makeSignedRational(5, 2), makeSignedRational(4, 1)];
const drawingMultipliers = [makeSignedRational(1, 2), makeSignedRational(3, 2), makeSignedRational(2, 1)];

function scale(actualPerDrawingUnit: AlgebraicScalar): DrawingScale {
    const drawingLength = makeSignedRational(pick([1, 2, 3]), 1);
    return {drawingLength, actualLength: multiplyAffineScalars(drawingLength, actualPerDrawingUnit), actualPerDrawingUnit};
}
function resize({width, height}: ScaleDrawingDimensions, factor: AlgebraicScalar): ScaleDrawingDimensions {
    return {width: multiplyAffineScalars(width, factor), height: multiplyAffineScalars(height, factor)};
}

export function drawScaleDrawing(profile: 'length' | 'area'): ScaleDrawingCalculationProblem;
export function drawScaleDrawing(profile: 'reproduce'): ScaleDrawingReproductionProblem;
export function drawScaleDrawing(profile: ScaleDrawingFigureProblem['profile']): ScaleDrawingFigureProblem {
    const drawing = {width: pick(drawingWidths), height: pick(drawingHeights)};
    const source = scale(pick(actualFactors));
    const actual = resize(drawing, source.actualPerDrawingUnit);
    const base = {kind: 'scale-drawing-figures', context: pick(contexts), drawing, actual, scale: source} as const;

    if (profile === 'length') return {...base, profile, measuredSide: pick(['width', 'height'] as const)};
    if (profile === 'area') {
        const drawingArea = multiplyAffineScalars(drawing.width, drawing.height);
        const areaMultiplier = multiplyAffineScalars(source.actualPerDrawingUnit, source.actualPerDrawingUnit);
        return {...base, profile, drawingArea, areaMultiplier, actualArea: multiplyAffineScalars(drawingArea, areaMultiplier)};
    }
    const drawingMultiplier = pick(drawingMultipliers);
    const newScale = scale(divideAffineScalars(source.actualPerDrawingUnit, drawingMultiplier));
    return {...base, profile, drawingMultiplier, newScale, newDrawing: resize(drawing, drawingMultiplier)};
}
