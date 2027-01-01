import type {FunctionPoint} from './functions-and-bivariate-statistics.ts';

export type QuadraticFeatureRecordsProblem = Readonly<{
    kind: 'quadratic-feature-records';
    feature: 'extremum' | 'zeros';
    scale: number;
    vertex: FunctionPoint;
    zeros: readonly [number, number];
    scaleInput: number;
    verificationInput: number;
}>;

export function quadraticFeatureValue({scale, vertex}: QuadraticFeatureRecordsProblem, x: number): number {
    return scale * (x - vertex.x) ** 2 + vertex.y;
}

export function quadraticFeatureRow(data: QuadraticFeatureRecordsProblem, x: number): FunctionPoint {
    return {x, y: quadraticFeatureValue(data, x)};
}
