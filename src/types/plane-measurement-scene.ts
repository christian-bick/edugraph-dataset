export type PlaneMeasurementPointId = 'A' | 'B' | 'C' | 'D' | 'O' | 'R';

export type PlaneMeasurementPoint = Readonly<{
    id: PlaneMeasurementPointId;
    x: number;
    y: number;
}>;

export type PlaneMeasurementGeometry =
    | Readonly<{
        figure: 'rectangle';
        vertices: readonly [PlaneMeasurementPoint, PlaneMeasurementPoint, PlaneMeasurementPoint, PlaneMeasurementPoint];
        width: number;
        height: number;
    }>
    | Readonly<{
        figure: 'triangle';
        vertices: readonly [PlaneMeasurementPoint, PlaneMeasurementPoint, PlaneMeasurementPoint];
        /** The lengths of AB, BC and CA. */
        sides: readonly [number, number, number];
        altitude: number;
    }>
    | Readonly<{
        figure: 'circle';
        center: PlaneMeasurementPoint;
        pointOnCircle: PlaneMeasurementPoint;
        radius: number;
    }>;

export type PlaneMeasurementObject = 'region' | 'boundary';

/** Constructible points, exact dimensions and both measures in the same scene. */
export type PlaneMeasurementSceneProblem = Readonly<{
    kind: 'plane-measurement-scene';
    geometry: PlaneMeasurementGeometry;
    goal: PlaneMeasurementObject;
    lengthUnit: 'cm';
    /** Circle measures multiply these coefficients by π. Polygon measures use them directly. */
    measures: Readonly<Record<PlaneMeasurementObject, number>>;
}>;
