export type PracticalFunctionModel = 'affine' | 'direct' | 'inverse';

export type PracticalFunctionAssignmentProblem = Readonly<{
    kind: 'practical-function-assignment';
    model: PracticalFunctionModel;
    coefficient: number;
    intercept: number;
    inputs: readonly [number, number, number];
}>;
