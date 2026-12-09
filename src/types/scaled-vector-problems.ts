/** Components and Euclidean magnitudes of a scalar multiple, with its directional relation. */
export type ScaledVectorProblem = Readonly<{
    vector: readonly [x: number, y: number];
    scalar: number;
    product: readonly [x: number, y: number];
    magnitude: number;
    productMagnitude: number;
    direction: 'same' | 'opposite' | 'none';
}>;
