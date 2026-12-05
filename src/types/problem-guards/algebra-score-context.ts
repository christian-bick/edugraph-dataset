import type {AlgebraExpressionEquivalenceProblem, AlgebraicScalar, ExactSymbolicExpressionNode} from '../problems.ts';
import {isAlgebraExpressionEquivalenceProblem} from './algebra-equivalence.ts';
import {compareSignedRationals, isCanonicalSignedRational} from './signed-rational.ts';
import {isRecord, isTrimmedNonemptyString} from './values.ts';

export type AlgebraScoreContextProblem = AlgebraExpressionEquivalenceProblem & Required<Pick<AlgebraExpressionEquivalenceProblem, 'scoreContext'>>;

const isValue = (node: ExactSymbolicExpressionNode, value: AlgebraicScalar): boolean =>
    node.kind === 'number' && compareSignedRationals(node.value, value) === 0;
const isVariable = (node: ExactSymbolicExpressionNode, symbol: string): boolean =>
    node.kind === 'variable' && node.symbolId === symbol;

/** Bind the verbal score adjustment to the original symbolic expression. */
export function isAlgebraScoreContextProblem(value: unknown): value is AlgebraScoreContextProblem {
    if (!isAlgebraExpressionEquivalenceProblem(value) || !isRecord(value.scoreContext)) return false;
    const {scoreSymbolId, adjustmentMultiplier, preliminaryOffset} = value.scoreContext;
    if (!isTrimmedNonemptyString(scoreSymbolId) || !isCanonicalSignedRational(adjustmentMultiplier)
        || !isCanonicalSignedRational(preliminaryOffset)) return false;
    const source = value.expressions.find(expression => expression.expressionId === value.validIdentity.sourceExpressionId)?.root;
    if (!source || source.kind !== 'binary' || source.operation !== 'addition' || !isVariable(source.right, scoreSymbolId)) return false;
    const adjustment = source.left;
    if (adjustment.kind !== 'binary' || adjustment.operation !== 'multiplication' || !isValue(adjustment.left, adjustmentMultiplier)
        || adjustment.right.kind !== 'group') return false;
    const adjustedScore = adjustment.right.expression;
    return adjustedScore.kind === 'binary' && adjustedScore.operation === 'addition'
        && isVariable(adjustedScore.left, scoreSymbolId) && isValue(adjustedScore.right, preliminaryOffset);
}
