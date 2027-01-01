type CartesianFrameDimensions = Readonly<{
    dimension: 2 | 3; width: number; depth: number; height: number;
}>;
export type VectorComponents = readonly [number, number] | readonly [number, number, number];
export type CoordinateFrameProblem = CartesianFrameDimensions & Readonly<{coordinates: readonly VectorComponents[]}>;

/** Centimetre coordinates for the frame with origin A and axes along the incident edges. */
export function cartesianFrameCoordinates({dimension, width: w, depth: d, height: h}: CartesianFrameDimensions): readonly VectorComponents[] {
    return dimension === 2 ? [[0, 0], [w, 0], [w, h], [0, h]]
        : [[0, 0, 0], [w, 0, 0], [w, d, 0], [0, d, 0], [0, 0, h], [w, 0, h], [w, d, h], [0, d, h]];
}

export type VectorDependenceProblem = Readonly<{
    first: VectorComponents; second: VectorComponents; witness: 'zero' | 'proportional' | 'incompatible';
    factor?: number;
}>;
