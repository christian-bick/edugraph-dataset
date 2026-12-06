import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import {buildStatementAssignmentCheck} from '../../../generators/algebra/algebra-statement-core-helpers.ts';
import {buildAlgebraicEquationProblem} from '../../../generators/algebra/algebra-statement-helpers.ts';
import {buildExactNumericCalculation} from '../../../generators/arithmetic/exact-numeric-calculation-helpers.ts';
import type {ViewRenderPayload} from '../../../types/ml-engine.ts';
import type {AlgebraicEquationProblem, AlgebraicNotation, AlgebraicUnit, ExactEquation, ExactNumericalExpressionNode,
    ExactSymbolicExpressionNode, StatementAmbientDomain} from '../../../types/problems.ts';
import {AlgebraArithmeticMethodComparisonCore} from './algebra-arithmetic-method-comparison/view.tsx';
import {AlgebraTwoStepEquationSolveCore} from './algebra-two-step-equation-solve/view.tsx';

const variable = {symbolId: 'x', symbol: 'x'} as const;
const domain: StatementAmbientDomain = {kind: 'numeric', values: {kind: 'rational', lower: {value: {numerator: 0, denominator: 1}, inclusive: true},
    upper: null, excludedValues: []}};
const numberUnit: AlgebraicUnit = {subject: 'number', name: 'number', dimensions: {currency: 0, time: 0, count: 0, length: 0}};
const policy = {domain: 'rational', maximumAbsoluteValue: {numerator: 100, denominator: 1}, maximumNodes: 10, maximumDepth: 6, maximumExponent: 0} as const;
const literal = (id: string, numerator: number, denominator = 1) => {
    const notation: AlgebraicNotation = denominator === 1 ? {kind: 'integer', numeral: String(numerator)} : {kind: 'fraction', numerator, denominator};
    return {id, kind: 'number', value: {numerator, denominator}, notation} as const;
};
const combine = <Node extends ExactSymbolicExpressionNode>(id: string, operation: 'addition' | 'subtraction' | 'multiplication' | 'division', left: Node, right: Node) =>
    ({id, kind: 'binary', operation, left, right} as const);
const group = <Node extends ExactSymbolicExpressionNode>(id: string, expression: Node) => ({id, kind: 'group', expression} as const);

function fixture(form: 'scaled-then-added' | 'added-then-scaled', contextual: boolean): AlgebraicEquationProblem {
    const scaledFirst = form === 'scaled-then-added';
    const p = scaledFirst ? literal('p', 5, 2) : literal('p', 3);
    const q = scaledFirst ? literal('q', 3, 2) : literal('q', 1, 2);
    const r = scaledFirst ? literal('r', 39, 4) : literal('r', 45, 4);
    const x = {kind: 'variable', symbolId: variable.symbolId, id: 'x'} as const;
    const original: ExactEquation = {operator: 'equal', left: scaledFirst
        ? combine<ExactSymbolicExpressionNode>('original', 'addition', combine<ExactSymbolicExpressionNode>('product', 'multiplication', p, x), q)
        : combine<ExactSymbolicExpressionNode>('original', 'multiplication', p, group<ExactSymbolicExpressionNode>('parentheses', combine<ExactSymbolicExpressionNode>('sum', 'addition', x, q))), right: r};
    const residual = scaledFirst ? p : q;
    const intermediate = scaledFirst ? literal('intermediate', 33, 4) : literal('intermediate', 15, 4);
    const statement: ExactEquation = {operator: 'equal', left: scaledFirst ? combine<ExactSymbolicExpressionNode>('product', 'multiplication', p, x)
        : combine<ExactSymbolicExpressionNode>('sum', 'addition', x, q), right: intermediate};
    const root = scaledFirst ? literal('root', 33, 10) : literal('root', 13, 4);
    const assignment = {symbolId: variable.symbolId, value: root.value, notation: root.notation};
    const base = buildAlgebraicEquationProblem({variable, ambientDomain: domain, candidateUniverse: [{id: 'candidate', value: root.value, notation: root.notation}],
        assignment, statement, context: {kind: 'number-relation', relationship: scaledFirst ? 'scaled-value' : 'sum',
            variableQuantity: {quantityId: 'input', meaning: 'input-number', unit: numberUnit},
            constantQuantity: {quantityId: 'constant', meaning: scaledFirst ? 'scale-factor' : 'added-number', unit: numberUnit,
                value: residual.value, notation: residual.notation},
            resultQuantity: {quantityId: 'result', meaning: 'resulting-number', unit: numberUnit, value: intermediate.value, notation: intermediate.notation}}});
    const first = combine<ExactNumericalExpressionNode>('numeric-first', scaledFirst ? 'subtraction' : 'division', r, scaledFirst ? q : p);
    const arithmetic = buildExactNumericCalculation(combine<ExactNumericalExpressionNode>('numeric-second', scaledFirst ? 'division' : 'subtraction',
        group('numeric-parentheses', first), scaledFirst ? p : q), policy);
    return {...base, twoStep: {form, original, arithmetic, story: contextual ? {kind: scaledFirst ? 'taxi-fare' : 'ticket-bundle'} : undefined,
        firstTransformation: scaledFirst ? {kind: 'subtract-same-addend', before: original, operand: q.value, after: statement, rightDifference: intermediate.value}
            : {kind: 'divide-by-nonzero-coefficient', before: original, divisor: p.value, after: statement, rightQuotient: intermediate.value},
        originalCheck: buildStatementAssignmentCheck(original, variable, domain, assignment)}};
}

const stripsTags = (markup: string) => markup.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();

function payload<View extends 'algebra-two-step-equation-solve' | 'algebra-arithmetic-method-comparison'>(viewId: View, data: AlgebraicEquationProblem,
    isSolutionView: boolean): ViewRenderPayload<View> {
    return {viewId, isSolutionView, seed: 1, targetLabels: [], problem: {type: 'arithmetic', data, labels: []}};
}

it.each([
    ['scaled-then-added', 'Subtract (3/2) from both sides.', 'Divide both sides by (5/2).', '33/10'],
    ['added-then-scaled', 'Divide both sides by 3.', 'Subtract (1/2) from both sides.', '13/4']
] as const)('shows the original %s form and withholds its inverse work until solution', (form, first, second, result) => {
    const data = fixture(form, false);
    const question = renderToStaticMarkup(<AlgebraTwoStepEquationSolveCore payload={payload('algebra-two-step-equation-solve', data, false)} />);
    const solution = renderToStaticMarkup(<AlgebraTwoStepEquationSolveCore payload={payload('algebra-two-step-equation-solve', data, true)} />);
    expect(question).toContain('data-role="original-two-step-equation"');
    expect(question).not.toContain('data-role="two-step-equation-work"');
    expect(question).not.toContain(result);
    expect(solution.match(/data-role="equation-inverse-step"/g)).toHaveLength(2);
    expect(solution.indexOf(first)).toBeGreaterThan(-1);
    expect(solution.indexOf(second)).toBeGreaterThan(solution.indexOf(first));
    expect(stripsTags(solution)).toContain(`Substitute x = ${result}.`);
    expect(solution).toContain('data-role="two-step-original-check"');
});

it.each([
    ['scaled-then-added', 'taxi charges', 'Remove the fee before dividing by the rate.', '33/10 miles'],
    ['added-then-scaled', 'buys 3 tickets', 'Divide first to recover the price per ticket, then subtract the fee.', '13/4 dollars']
] as const)('gives both methods for %s and reveals only the explanation in solution mode', (form, scene, explanation, answer) => {
    const data = fixture(form, true);
    const question = renderToStaticMarkup(<AlgebraArithmeticMethodComparisonCore payload={payload('algebra-arithmetic-method-comparison', data, false)} />);
    const solution = renderToStaticMarkup(<AlgebraArithmeticMethodComparisonCore payload={payload('algebra-arithmetic-method-comparison', data, true)} />);
    expect(question).toContain(scene);
    expect(question.match(/data-role="algebra-method-step"/g)).toHaveLength(2);
    expect(question.match(/data-role="arithmetic-method-step"/g)).toHaveLength(2);
    expect(question).not.toContain('data-role="method-correspondence"');
    expect(solution).toContain('data-role="method-correspondence"');
    expect(solution).toContain(explanation);
    expect(solution).toContain(answer);
});
