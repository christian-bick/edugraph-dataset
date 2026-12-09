export type BoxDimensions = readonly [length: number, width: number, height: number];

export type GeometricDesignProblem =
    | Readonly<{kind: 'page-grid'; ratio: readonly [number, number]; widths: readonly [number, number]; gutter: number; total: number}>
    | Readonly<{kind: 'rectangular-yard'; perimeter: number; side: number; area: number;
        alternateSides: readonly [number, number]; alternateArea: number}>
    | Readonly<{kind: 'box'; exactVolume: number; maximumDimension: number;
        cases: readonly Readonly<{dimensions: BoxDimensions; surface: number}>[]}>;
