import type {ConstrainedFigureDrawingProblem} from '../problems.ts';

const record = (input: unknown): input is Record<string, unknown> => typeof input === 'object' && input !== null;
const positiveMeasure = (input: unknown, maximum: number): input is number =>
    typeof input === 'number' && Number.isSafeInteger(input) && input > 0 && input <= maximum;
const at = (input: unknown, id: string, x: number, y: number): boolean =>
    record(input) && input.id === id && input.x === x && input.y === y;

export function isConstrainedFigureDrawingProblem(data: unknown): data is ConstrainedFigureDrawingProblem {
    if (!record(data) || data.kind !== 'constrained-figure' || data.profile !== 'drawing' || data.unit !== 'centimeters'
        || !record(data.givens) || !record(data.frame)) return false;
    const {givens, frame} = data;
    if (data.form === 'circle') {
        return positiveMeasure(givens.radius, 12) && at(frame.center, 'O', 0, 0) && at(frame.radiusPoint, 'P', givens.radius, 0);
    }
    const vertices = frame.vertices;
    if (!Array.isArray(vertices) || !positiveMeasure(givens.height, 7) || !at(vertices[0], 'A', 0, 0)) return false;
    if (data.form === 'triangle') {
        return vertices.length === 3 && positiveMeasure(givens.base, 9) && givens.includedAngle === 90
            && at(vertices[1], 'B', givens.base, 0) && at(vertices[2], 'C', 0, givens.height);
    }
    return data.form === 'right-trapezoid' && vertices.length === 4 && positiveMeasure(givens.bottom, 10) && positiveMeasure(givens.top, 9)
        && givens.top < givens.bottom && givens.parallel === true && givens.adjacentAngle === 90
        && at(vertices[1], 'B', givens.bottom, 0) && at(vertices[2], 'C', givens.top, givens.height) && at(vertices[3], 'D', 0, givens.height);
}
