import {type QuadraticFeatureRecordsProblem, quadraticFeatureValue} from '../quadratic-feature-records.ts';
import {isRecord} from './values.ts';

function boundedInteger(value: unknown, min: number, max: number): value is number {
    return typeof value === 'number' && Number.isSafeInteger(value) && value >= min && value <= max;
}

export function isQuadraticFeatureRecordsProblem(value: unknown): value is QuadraticFeatureRecordsProblem {
    if (!isRecord(value) || value.kind !== 'quadratic-feature-records' ||
        (value.feature !== 'extremum' && value.feature !== 'zeros') || !boundedInteger(value.scale, -3, 3) || value.scale === 0 ||
        !isRecord(value.vertex) || !boundedInteger(value.vertex.x, -2, 2) || !boundedInteger(value.vertex.y, -12, 12) ||
        !Array.isArray(value.zeros) || value.zeros.length !== 2 ||
        !boundedInteger(value.zeros[0], value.vertex.x - 2, value.vertex.x - 1) ||
        !boundedInteger(value.zeros[1], value.vertex.x + 1, value.vertex.x + 2) ||
        !boundedInteger(value.scaleInput, value.vertex.x - 2, value.vertex.x + 2) ||
        !boundedInteger(value.verificationInput, value.vertex.x - 2, value.vertex.x + 2)) return false;
    const problem = value as QuadraticFeatureRecordsProblem;
    const first = problem.scaleInput - problem.vertex.x;
    const second = problem.verificationInput - problem.vertex.x;
    return first * second < 0 && Math.abs(first) !== Math.abs(second) &&
        problem.zeros.every(root => quadraticFeatureValue(problem, root) === 0);
}
