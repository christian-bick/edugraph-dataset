/** A right pyramid uses the perpendicular height from the apex to its polygonal base. */
export type PyramidVolumeProblem = Readonly<{
    kind: 'pyramid-volume-relations';
    base: 'rectangle' | 'right-triangle';
    width: number;
    depth: number;
    baseArea: number;
    height: number;
    volume: number;
    unit: 'm' | 'ft';
    inverseUnknown: 'height' | 'base-area';
}>;
