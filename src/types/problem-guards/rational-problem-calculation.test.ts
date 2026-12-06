import {describe, expect, it} from 'vitest';
import {buildExactNumericCalculation} from '../../generators/arithmetic/exact-numeric-calculation-helpers.ts';
import {makeSignedRationalAxis, makeSignedRationalLocation} from '../../generators/number/signed-rational-axis-helpers.ts';
import type {ArithmeticOperation, ExactNumericLiteral, ExactNumericalExpressionNode, RationalProblemCalculationProblem} from '../problems.ts';
import {isRationalProblemCalculationProblem} from './rational-problem-calculation.ts';

const q = (numerator: number, denominator = 1) => ({numerator, denominator});
const number = (id: string, numerator: number, denominator = 1): ExactNumericLiteral => ({
    id, kind: 'number', value: q(numerator, denominator), notation: denominator === 1
        ? {kind: 'integer', numeral: String(numerator)} : {kind: 'fraction', numerator, denominator}
});
const binary = (id: string, operation: ArithmeticOperation, left: ExactNumericalExpressionNode,
    right: ExactNumericalExpressionNode): ExactNumericalExpressionNode => ({id, kind: 'binary', operation, left, right});
const calculate = (expression: ExactNumericalExpressionNode) => buildExactNumericCalculation(expression, {
    domain: 'rational', maximumAbsoluteValue: q(100), maximumNodes: 10, maximumDepth: 5, maximumExponent: 0
});
const kind = 'rational-problem-calculations';

describe('rational problem calculation guard', () => {
    it('validates the visible operands and sign-preserving complex quotient', () => {
        const left = number('left', -3, 4), right = number('right', 5, 8);
        const data = {
            kind, profile: 'binary', operation: 'division', layout: 'stacked-fraction', operands: [left, right], reciprocal: number('inverse', 8, 5),
            context: {kind: 'elevation', reference: 'sea-level', unit: 'meters'}, calculation: calculate(binary('root', 'division', left, right))
        } as const satisfies RationalProblemCalculationProblem;
        expect(isRationalProblemCalculationProblem(data)).toBe(true);
        expect(isRationalProblemCalculationProblem({...data, operands: [right, left]})).toBe(false);
        expect(isRationalProblemCalculationProblem({...data, operation: 'multiplication'})).toBe(false);
        expect(isRationalProblemCalculationProblem({...data, reciprocal: right})).toBe(false);
    });

    it('preserves the exact factor across a percentage conversion', () => {
        const factor = number('factor', 1, 4), reference = number('reference', 32), adjustment = number('adjustment', 1, 2);
        const data = {
            kind, profile: 'form', factor, reference, adjustment, conversion: {kind: 'percentage', original: number('percent', 25)},
            calculation: calculate(binary('root', 'subtraction', binary('product', 'multiplication', factor, reference), adjustment))
        } as const satisfies RationalProblemCalculationProblem;
        expect(isRationalProblemCalculationProblem(data)).toBe(true);
        expect(isRationalProblemCalculationProblem({...data, conversion: {...data.conversion, original: number('percent', 50)}})).toBe(false);
    });

    it('checks that both tool movements and the expression reach the same endpoint', () => {
        const axis = makeSignedRationalAxis(q(1, 4), -4, 4);
        const positions = [2, 5, 3].map(index => makeSignedRationalLocation(axis, index));
        const start = number('start', -1, 2), first = number('first', 3, 4), second = number('second', -1, 2);
        const data = {
            kind, profile: 'tool', axis, positions, displacements: [first, second],
            calculation: calculate(binary('root', 'addition', binary('initial', 'addition', start, first), second))
        };
        expect(isRationalProblemCalculationProblem(data)).toBe(true);
        expect(isRationalProblemCalculationProblem({...data, positions: [positions[0], positions[2], positions[1]]})).toBe(false);
    });

    it('requires both estimate bounds to enclose the exact result', () => {
        const estimate = (adjustment: ExactNumericLiteral) => calculate(binary('root', 'subtraction',
            binary('initial', 'addition', number('start', -6), number('change', 1, 2)), adjustment));
        const lower = estimate(number('adjustment', 3, 10)), upper = estimate(number('adjustment', 1, 5));
        const data = {kind, profile: 'estimate', lower, upper, proposed: number('claim', -23, 4), calculation: estimate(number('adjustment', 1, 4))};
        expect(isRationalProblemCalculationProblem(data)).toBe(true);
        expect(isRationalProblemCalculationProblem({...data, lower: upper, upper: lower})).toBe(false);
    });
});
