export type MixedPlaneFigureKind = 'step' | 'roof' | 'cap' | 'roof-and-cap';
export type MixedPlanePoint = readonly [number, number];
export type MixedPlaneSegment = Readonly<{from: MixedPlanePoint; to: MixedPlanePoint; length: number}>;
export type MixedPlaneArc = Readonly<{from: MixedPlanePoint; to: MixedPlanePoint; radius: number}>;

export type MixedPlaneFigureProblem = Readonly<{
    kind: 'mixed-plane-figure';
    figure: MixedPlaneFigureKind;
    width: number;
    height: number;
    roofHeight: number;
    extensionWidth: number;
    extensionHeight: number;
    perimeter: Readonly<{segments: readonly MixedPlaneSegment[]; arc?: MixedPlaneArc; straightLength: number}>;
    area: Readonly<{base: number; roof: number; extension: number; piCoefficient: number}>;
}>;

/** Use integer centimetre coordinates and reserve pi for the circular contribution. */
export function buildMixedPlaneFigure(figure: MixedPlaneFigureKind, width: number, height: number,
    roofHeight: number, extensionWidth: number): MixedPlaneFigureProblem {
    const stepped = figure === 'step';
    const roof = figure === 'roof' || figure === 'roof-and-cap';
    const cap = figure === 'cap' || figure === 'roof-and-cap';
    const extensionHeight = stepped ? height / 2 : 0;
    const rightStepLevel = height - extensionHeight;
    const topLeft = [0, 0] as const;
    const topRight = [width, 0] as const;
    const bottomRight = [width, height] as const;
    const bottomLeft = [0, height] as const;
    const outer = stepped
        ? [topLeft, topRight, [width, rightStepLevel], [width + extensionWidth, rightStepLevel],
            [width + extensionWidth, height], bottomLeft, topLeft] as const
        : roof
            ? [topLeft, [width / 2, -roofHeight], topRight, bottomRight, bottomLeft, topLeft] as const
            : [topLeft, topRight, bottomRight, bottomLeft, topLeft] as const;
    const segments = outer.slice(0, -1).flatMap((from, index) => {
        const to = outer[index + 1]!;
        if (cap && from === topRight && to === bottomRight) return [];
        return [{from, to, length: Math.hypot(to[0] - from[0], to[1] - from[1])}];
    });
    const radius = height / 2;
    return {
        kind: 'mixed-plane-figure', figure, width, height,
        roofHeight: roof ? roofHeight : 0, extensionWidth: stepped ? extensionWidth : 0, extensionHeight,
        perimeter: {segments, straightLength: segments.reduce((sum, segment) => sum + segment.length, 0),
            ...(cap ? {arc: {from: topRight, to: bottomRight, radius}} : {})},
        area: {base: width * height, roof: roof ? width * roofHeight / 2 : 0,
            extension: extensionHeight * extensionWidth, piCoefficient: cap ? radius * radius / 2 : 0}
    };
}
