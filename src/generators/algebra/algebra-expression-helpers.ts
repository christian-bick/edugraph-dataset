import {GeneratorValidationError} from '../../lib/errors.ts';
import type {AlgebraicBinding, AlgebraicExpressionContext, AlgebraicExpressionProblem, AlgebraicGroupedOperand,
    AlgebraicSymbolDeclaration, ExactNumericalExpressionNode, ExactSymbolicExpressionNode as Node,
    AlgebraicStructuralRelation as Relation} from '../../types/problems.ts';
import {buildExactNumericCalculation} from '../arithmetic/exact-numeric-calculation-helpers.ts';
import {inspectAlgebraicExpression} from './algebra-syntax-helpers.ts';
import type {AlgebraicBindingInput} from '../../types/problem-guards/algebra-expression.ts';
import {completeAlgebraicBindings, substituteAlgebraicBindings, algebraicStructuralRelations, algebraicDomainRestrictions,
    algebraicScalarNotation, groupedAlgebraicOperands,
    isAlgebraicExpressionProblem} from '../../types/problem-guards/algebra-expression.ts';
import {withAlgebraValidation} from './algebra-validation.ts';

export type AlgebraicExpressionInput = Readonly<{
    expression: Node;
    symbols: readonly [AlgebraicSymbolDeclaration, ...AlgebraicSymbolDeclaration[]];
    bindings: readonly AlgebraicBindingInput[];
    structuralKind: 'symbolic' | 'numeric';
    relation: Relation['kind'];
    context: AlgebraicExpressionContext;
}>;
const fail = (message: string): never => { throw new GeneratorValidationError('algebra-expressions', message); };
const policy = {domain: 'rational' as const, maximumAbsoluteValue: {numerator: Number.MAX_SAFE_INTEGER, denominator: 1},
    maximumNodes: Number.MAX_SAFE_INTEGER, maximumDepth: Number.MAX_SAFE_INTEGER, maximumExponent: Number.MAX_SAFE_INTEGER};

/** Build the complete linked relation; the requested relation is a mathematical proof family, never a learner task. */
export const buildAlgebraicExpressionProblem = withAlgebraValidation('algebra-expressions', (input: AlgebraicExpressionInput): AlgebraicExpressionProblem => {
    const nodes = inspectAlgebraicExpression(input.expression, input.symbols);
    const bindings = completeAlgebraicBindings(nodes, input.symbols, input.bindings);
    const substitutedExpression = substituteAlgebraicBindings(input.expression, new Map(bindings.map(binding => [binding.symbolId, binding])));
    const calculation = buildExactNumericCalculation(substitutedExpression, policy);
    const frame = input.structuralKind === 'symbolic' ? structuredClone(input.expression) : structuredClone(substitutedExpression);
    if (!['symbolic', 'numeric'].includes(input.structuralKind)) return fail('Invalid structural frame kind.');
    const frameNodes = inspectAlgebraicExpression(frame, input.symbols);
    const relations = algebraicStructuralRelations(frameNodes, new Map(calculation.nodeValues.map(row => [row.nodeId, row.value])));
    const primary = relations.find(relation => relation.kind === input.relation);
    if (!primary) return fail('The expression does not contain the specified structural relation.');
    const result: AlgebraicExpressionProblem = {
        kind: 'algebra-expressions', expression: structuredClone(input.expression), symbols: structuredClone(input.symbols), restrictions: algebraicDomainRestrictions(nodes),
        substitution: {bindings: bindings as [AlgebraicBinding, ...AlgebraicBinding[]], substitutedExpression, nodeValues: calculation.nodeValues, powerFacts: calculation.powerFacts,
            reductions: calculation.reductions, finalValue: calculation.finalValue, finalNotation: algebraicScalarNotation(calculation.finalValue),
            precedenceWitness: calculation.precedenceWitness},
        structuralExpression: input.structuralKind === 'symbolic' ? {kind: 'symbolic', expression: frame} : {kind: 'numeric', expression: frame as ExactNumericalExpressionNode},
        structuralRelations: [primary], groupedOperands: groupedAlgebraicOperands(frameNodes) as [AlgebraicGroupedOperand, ...AlgebraicGroupedOperand[]], context: structuredClone(input.context)
    };
    if (!isAlgebraicExpressionProblem(result)) return fail('Incomplete or incoherent algebraic relation, grouping or context.');
    return result;
});
