export type GeometricIdealizationProblem =
    | Readonly<{kind: 'trunk'; length: number; circumferences: readonly [number, number, number]; canopyWidth: number}>
    | Readonly<{kind: 'plot'; longSides: readonly [number, number]; shortSides: readonly [number, number]; fenceHeight: number}>;
