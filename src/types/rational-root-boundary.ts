export type RationalRootBoundaryProblem = Readonly<{
    kind: 'rational-root-boundary';
    radicand: number;
    neighboringSquares: readonly [
        lower: Readonly<{root: number; area: number}>,
        upper: Readonly<{root: number; area: number}>
    ];
}>;
