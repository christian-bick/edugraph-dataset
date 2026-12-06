import type {AlgebraicEquationProblem, AlgebraicNotation, AlgebraicScalar, AlgebraicUnit, ExactEquation, ExactNumericLiteral,
    StatementAmbientDomain, StatementCandidate} from '../../../types/problems.ts';
import {makeCoordinateNotation} from '../../coordinate/coordinate-helpers.ts';
import {makeSignedRational} from '../../number/signed-rational-helpers.ts';
import {buildExactNumericCalculation} from '../../arithmetic/exact-numeric-calculation-helpers.ts';
import {addAffineScalars, multiplyAffineScalars} from '../algebra-affine-helpers.ts';
import {buildStatementAssignmentCheck} from '../algebra-statement-core-helpers.ts';
import {buildAlgebraicEquationProblem} from '../algebra-statement-helpers.ts';

type Evidence = NonNullable<AlgebraicEquationProblem['twoStep']>;
type Frame = Readonly<{form: Evidence['form']; coefficient: AlgebraicScalar; addend: AlgebraicScalar;
    solution: AlgebraicScalar; story?: Evidence['story']}>;

const make = makeSignedRational;
const fractions = (pairs: readonly (readonly [number, number])[]): AlgebraicScalar[] => pairs.map(([n, d]) => make(n, d));
const integers = (values: readonly number[]): AlgebraicScalar[] => values.map(value => make(value, 1));
const forms = ['scaled-then-added', 'added-then-scaled'] as const;

function equationFrames(form: Frame['form'], coefficients: readonly AlgebraicScalar[], addends: readonly AlgebraicScalar[],
    solutions: readonly AlgebraicScalar[], story?: Frame['story']): Frame[] {
    return coefficients.flatMap(coefficient => addends.flatMap(addend => solutions.map(solution =>
        ({form, coefficient, addend, solution, ...(story ? {story} : {})}))));
}

export const symbolicFrames = forms.flatMap(form => equationFrames(form,
    fractions([[-3, 2], [-2, 3], [2, 3], [3, 2], [5, 4]]),
    fractions([[-5, 4], [-2, 3], [1, 2], [5, 4], [2, 1]]), fractions([[-5, 4], [-1, 2], [1, 3], [3, 2], [5, 2]])));

export const storyFrames = [
    ...equationFrames('scaled-then-added', fractions([[5, 2], [3, 1], [7, 2], [4, 1]]),
        fractions([[5, 2], [13, 4], [15, 4]]), fractions([[2, 1], [3, 1], [7, 2], [9, 2], [5, 1]]), {kind: 'taxi-fare'}),
    ...equationFrames('added-then-scaled', integers([3, 4, 5, 6, 7]), fractions([[5, 4], [3, 2], [9, 4]]),
        fractions([[13, 4], [4, 1], [21, 4], [13, 2]]), {kind: 'ticket-bundle'})
];

const variable = {symbolId: 'x', symbol: 'x'} as const;
const atom = {id: 'variable-x', kind: 'variable', symbolId: variable.symbolId} as const;
const numberUnit: AlgebraicUnit = {subject: 'number', name: 'number', dimensions: {currency: 0, time: 0, count: 0, length: 0}};

export function buildTwoStepEquationProblem({form, coefficient, addend, solution, story}: Frame): AlgebraicEquationProblem {
    const notation = (value: AlgebraicScalar): AlgebraicNotation => value.denominator === 1 ? makeCoordinateNotation(value, 'integer')
        : makeCoordinateNotation(value, story && 100 % value.denominator === 0 ? 'decimal' : 'fraction');
    const number = (id: string, value: AlgebraicScalar): ExactNumericLiteral => ({id, kind: 'number', value, notation: notation(value)});
    const p = number('coefficient', coefficient), q = number('addend', addend);
    const additive = {kind: 'binary', id: 'variable-plus-addend', operation: 'addition', left: atom, right: q} as const;
    const multiplicative = {kind: 'binary', id: 'scaled-variable', operation: 'multiplication', left: p, right: atom} as const;
    const scalarFirst = form === 'added-then-scaled';
    const intermediate = scalarFirst ? addAffineScalars(solution, addend) : multiplyAffineScalars(coefficient, solution);
    const residualTotal = number('residual-total', intermediate);
    const total = scalarFirst ? multiplyAffineScalars(coefficient, intermediate) : addAffineScalars(intermediate, addend);
    const r = number('original-total', total);
    const original: ExactEquation = {operator: 'equal', right: r, left: scalarFirst
        ? {kind: 'binary', id: 'original-operations', operation: 'multiplication', left: p,
            right: {kind: 'group', id: 'original-group', expression: additive}}
        : {kind: 'binary', id: 'original-operations', operation: 'addition', left: multiplicative, right: q}};
    const statement: ExactEquation = {operator: 'equal', left: scalarFirst ? additive : multiplicative, right: residualTotal};
    const firstTransformation: Evidence['firstTransformation'] = scalarFirst
        ? {kind: 'divide-by-nonzero-coefficient', before: original, divisor: coefficient, after: statement, rightQuotient: intermediate}
        : {kind: 'subtract-same-addend', before: original, operand: addend, after: statement, rightDifference: intermediate};
    const arithmetic = buildExactNumericCalculation({kind: 'binary', id: 'arithmetic-answer', operation: scalarFirst ? 'subtraction' : 'division',
        left: {kind: 'group', id: 'arithmetic-group', expression: {kind: 'binary', id: 'arithmetic-first-step',
            operation: scalarFirst ? 'division' : 'subtraction', left: r, right: scalarFirst ? p : q}}, right: scalarFirst ? q : p},
    {domain: 'rational', maximumAbsoluteValue: make(100, 1), maximumNodes: 6, maximumDepth: 4, maximumExponent: 0});

    const zero = make(0, 1);
    const ambientDomain: StatementAmbientDomain = {kind: 'numeric', values: {kind: 'rational',
        lower: story ? {value: zero, inclusive: true} : null, upper: null, excludedValues: []}};
    const assignment = {symbolId: variable.symbolId, value: solution, notation: notation(solution)};
    const other = addAffineScalars(solution, make(1, 1));
    const candidateUniverse: readonly [StatementCandidate, StatementCandidate] = [
        {id: 'candidate-0', value: solution, notation: assignment.notation}, {id: 'candidate-1', value: other, notation: notation(other)}
    ];
    const parameter = scalarFirst ? q : p;
    const context: AlgebraicEquationProblem['context'] = {kind: 'number-relation', relationship: scalarFirst ? 'sum' : 'scaled-value',
        variableQuantity: {quantityId: 'input', meaning: 'input-number', unit: numberUnit},
        constantQuantity: {quantityId: 'constant', meaning: scalarFirst ? 'added-number' : 'scale-factor', unit: numberUnit,
            value: parameter.value, notation: parameter.notation},
        resultQuantity: {quantityId: 'result', meaning: 'resulting-number', unit: numberUnit, value: intermediate, notation: residualTotal.notation}};
    const residual = buildAlgebraicEquationProblem({variable, ambientDomain, statement, candidateUniverse, assignment, context});
    const originalCheck = buildStatementAssignmentCheck(original, variable, ambientDomain, assignment);
    return {...residual, twoStep: {form, original, firstTransformation, arithmetic, originalCheck, ...(story ? {story} : {})}};
}
