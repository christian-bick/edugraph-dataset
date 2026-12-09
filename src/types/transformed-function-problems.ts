import type {FunctionPoint} from './functions-and-bivariate-statistics.ts';

export type FunctionChange = 'add-output' | 'scale-output' | 'scale-input' | 'add-input';
export type TransformationTrace = Readonly<{
    points: readonly FunctionPoint[];
    vertex: FunctionPoint;
    domain: readonly [number, number];
    closed: readonly [boolean, boolean];
}>;
export type FunctionChangeCase = Readonly<{
    k: number;
    coordinateMap: Readonly<{xScale: number; xShift: number; yScale: number; yShift: number}>;
    trace: TransformationTrace;
}>;
export type TransformedFunctionProblem = Readonly<{
    kind: 'transformed-function-graphs';
    shape: 'absolute' | 'quadratic';
    coefficient: number;
    form: FunctionChange;
    source: TransformationTrace;
    selected: FunctionChangeCase;
    investigation: readonly [FunctionChangeCase, FunctionChangeCase];
    extent: number;
}>;
