export type PlaneVector = readonly [x: number, y: number];

export type DirectedVector = Readonly<{
    components: PlaneVector;
    magnitude: number;
    angle: number;
}>;

/** Free vectors carry their polar data and exact geometric roles in the sum and ordered difference. */
export type GeometricVectorPairProblem = Readonly<{
    construction: 'head-to-tail' | 'parallelogram' | 'difference' | 'compare' | 'polar' | 'inverse';
    first: DirectedVector;
    second: DirectedVector;
    sum: DirectedVector;
    difference: DirectedVector;
    opposite: PlaneVector;
}>;
