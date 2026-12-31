export type RectangleCut = readonly [leftY: number, rightY: number];
export type CutPoint = Readonly<{x: number; y: number}>;
export type CutPiece = readonly [CutPoint, CutPoint, CutPoint, CutPoint];

export type CutSection = {
    cut: RectangleCut;
    pieces: readonly [upper: CutPiece, lower: CutPiece];
};

export type ShapeDissectionSceneProblem = {
    kind: 'rectangle-cut-prediction';
    width: number;
    height: number;
    rectangleCut: RectangleCut;
    sections: readonly [CutSection, CutSection, CutSection];
};

export function rectangleCutPieces(width: number, height: number, [left, right]: RectangleCut): CutSection['pieces'] {
    return [
        [{x: 0, y: 0}, {x: width, y: 0}, {x: width, y: right}, {x: 0, y: left}],
        [{x: 0, y: left}, {x: width, y: right}, {x: width, y: height}, {x: 0, y: height}]
    ];
}

/** Treat a pair of trapezoids symmetric under a flip, rotation or exchange as the same option. */
export function shapeCutSignature(height: number, [left, right]: RectangleCut): string {
    const normalizeSides = (a: number, b: number) => [Math.min(a, b), Math.max(a, b)].join(',');
    return [normalizeSides(left, right), normalizeSides(height - left, height - right)].sort().join('/');
}
