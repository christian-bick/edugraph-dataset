export type SolidMeasurementGeometry =
    | Readonly<{figure: 'rectangular-prism'; width: number; depth: number; height: number}>
    | Readonly<{figure: 'square-pyramid'; side: number; height: number; slantHeight: number}>
    | Readonly<{figure: 'cylinder'; radius: number; height: number}>
    | Readonly<{figure: 'cone'; radius: number; height: number; slantHeight: number}>
    | Readonly<{figure: 'sphere'; radius: number}>;

export type SolidMeasurementObject = 'surface' | 'interior';

export type SolidMeasureCoefficient = Readonly<{numerator: number; denominator: 1 | 3}>;

/** Constructible solid dimensions and exact measures of its surface and enclosed space. */
export type SolidMeasurementSceneProblem = Readonly<{
    kind: 'solid-measurement-scene';
    geometry: SolidMeasurementGeometry;
    goal: SolidMeasurementObject;
    lengthUnit: 'cm';
    /** Curved solids multiply each coefficient by π. */
    measures: Readonly<Record<SolidMeasurementObject, SolidMeasureCoefficient>>;
}>;
