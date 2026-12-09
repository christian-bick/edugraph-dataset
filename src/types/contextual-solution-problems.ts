export type ContextualAffineQuadraticEquationProblem = Readonly<
    | {kind: 'affine-purchase'; initial: number; perItem: number; quantity: number; total: number}
    | {kind: 'rectangular-area'; difference: number; width: number; length: number; area: number}
>;
export type ContextualInequalityProblem = Readonly<{
    initial: number;
    perItem: number;
    budget: number;
    inclusive: boolean;
    amount: number;
    remainder: number;
    maximum: number;
}>;
