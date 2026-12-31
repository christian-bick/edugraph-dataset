export type LaserReferencePoint = 'front' | 'rear';
export type LaserDecimalPlaces = 2 | 3;

/** A laser reading measured from the selected edge and recorded to the instrument's display resolution. */
export interface LaserDistanceObservationProblem {
    readonly kind: 'laser-distance-observation';
    readonly referencePoint: LaserReferencePoint;
    readonly bodyLengthMm: number;
    readonly lensToTargetMm: number;
    readonly reading: Readonly<{
        unit: 'm';
        millimetres: number;
        decimalPlaces: LaserDecimalPlaces;
    }>;
}
