import type {ScaleDrawingFigureProblem} from '../../../types/problems.ts';

const exact = (numerator: number, denominator = 1) => ({numerator, denominator});
const source = {
    kind: 'scale-drawing-figures',
    context: 'garden',
    drawing: {width: exact(4), height: exact(3)},
    actual: {width: exact(24), height: exact(18)},
    scale: {drawingLength: exact(2), actualLength: exact(12), actualPerDrawingUnit: exact(6)}
} as const;

export const scaleLengthProblem: ScaleDrawingFigureProblem = {...source, profile: 'length', measuredSide: 'width'};
export const scaleAreaProblem: ScaleDrawingFigureProblem = {
    ...source, profile: 'area', drawingArea: exact(12), areaMultiplier: exact(36), actualArea: exact(432)
};
export const scaleEnlargement: ScaleDrawingFigureProblem = {
    ...source, profile: 'reproduce', newScale: {drawingLength: exact(1), actualLength: exact(3), actualPerDrawingUnit: exact(3)},
    drawingMultiplier: exact(2), newDrawing: {width: exact(8), height: exact(6)}
};
export const scaleReduction: ScaleDrawingFigureProblem = {
    ...source, profile: 'reproduce', newScale: {drawingLength: exact(1), actualLength: exact(12), actualPerDrawingUnit: exact(12)},
    drawingMultiplier: exact(1, 2), newDrawing: {width: exact(2), height: exact(3, 2)}
};
