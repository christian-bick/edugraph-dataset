import type {AlgebraicSymbolDeclaration, ExactSymbolicExpressionNode} from './problems.ts';

export type ExpressionPartRole = 'term' | 'factor' | 'coefficient' | 'composite';
export type ExpressionPartScenario =
    | Readonly<{kind: 'hourly-rental' | 'tank-fill'; fixed: number; rate: number}>
    | Readonly<{kind: 'savings' | 'culture' | 'kits' | 'assembly'; originalOuter: number; revisedOuter: number}>;

/** Literal powers in the existing exact syntax retain their original contract.
 * The modeled growth case has a named, nonnegative integer as its exponent. */
export type ContextualQuantityExpression =
    | Readonly<{kind: 'ordinary'; root: ExactSymbolicExpressionNode}>
    | Readonly<{kind: 'scaled-symbolic-power'; id: string; scale: ExactSymbolicExpressionNode;
        power: Readonly<{id: string; base: ExactSymbolicExpressionNode; exponent: ExactSymbolicExpressionNode}>}>;

export type ContextualPartReferent = 'rental-charge' | 'added-volume' | 'rental-duration' | 'filling-time'
    | 'hourly-price' | 'flow-rate' | 'balance-multiplier' | 'population-multiplier' | 'items-per-kit' | 'minutes-per-unit';
export type ContextualExpressionPartProblem = Readonly<{
    scenario: ExpressionPartScenario;
    symbols: readonly AlgebraicSymbolDeclaration[];
    expression: ContextualQuantityExpression;
    part: Readonly<{role: ExpressionPartRole; nodeId: string; parentNodeId: string; referent: ContextualPartReferent;
        /** The coefficient's designated variable factor. */
        variablePartId?: string}>;
}>;
