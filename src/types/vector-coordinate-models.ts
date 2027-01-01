export type CoordinateFrameProblem = Readonly<{
    dimension: 2 | 3; width: number; depth: number; height: number;
}>;
export type VectorComponents = readonly [number, number] | readonly [number, number, number];
export type VectorDependenceProblem = Readonly<{
    first: VectorComponents; second: VectorComponents; witness: 'zero' | 'proportional' | 'incompatible';
    factor?: number;
}>;
