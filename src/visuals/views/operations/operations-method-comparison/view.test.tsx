import {renderToStaticMarkup} from 'react-dom/server';
import {describe, expect, it} from 'vitest';
import type {ArithmeticMethodPairProblem, ArithmeticOperation, NumericalExpressionNode} from '../../../../types/problems.ts';
import {OperationsMethodComparisonCore} from './view.tsx';

const number = (value: number): NumericalExpressionNode => ({kind: 'number', value});
const group = (expression: NumericalExpressionNode): NumericalExpressionNode => ({kind: 'group', expression, value: expression.value});
const combine = (operation: ArithmeticOperation, left: number | NumericalExpressionNode, right: number | NumericalExpressionNode,
    value: number): NumericalExpressionNode => ({
    kind: 'operation', operation, left: typeof left === 'number' ? number(left) : left,
    right: typeof right === 'number' ? number(right) : right, value
});

const addition: ArithmeticMethodPairProblem = {kind: 'arithmetic-method-pair', operation: 'addition', operands: [36, 19], result: 55, methods: [
    {kind: 'place-value-sums', rewrites: [combine('addition', 30, 6, 36), combine('addition', 10, 9, 19)],
        expression: combine('addition', group(combine('addition', 30, 10, 40)), group(combine('addition', 6, 9, 15)), 55)},
    {kind: 'round-and-compensate', rewrites: [combine('subtraction', 20, 1, 19)],
        expression: combine('subtraction', group(combine('addition', 36, 20, 56)), 1, 55)}
]};

const subtraction: ArithmeticMethodPairProblem = {kind: 'arithmetic-method-pair', operation: 'subtraction', operands: [63, 27], result: 36, methods: [
    {kind: 'place-value-differences', rewrites: [combine('addition', 50, 13, 63), combine('addition', 20, 7, 27)],
        expression: combine('addition', group(combine('subtraction', 50, 20, 30)), group(combine('subtraction', 13, 7, 6)), 36)},
    {kind: 'round-and-compensate', rewrites: [combine('subtraction', 30, 3, 27)],
        expression: combine('addition', group(combine('subtraction', 63, 30, 33)), 3, 36)}
]};

const multiplication: ArithmeticMethodPairProblem = {kind: 'arithmetic-method-pair', operation: 'multiplication', operands: [6, 19], result: 114, methods: [
    {kind: 'partial-products', rewrites: [combine('addition', 10, 9, 19)],
        expression: combine('addition', group(combine('multiplication', 6, 10, 60)), group(combine('multiplication', 6, 9, 54)), 114)},
    {kind: 'round-and-compensate', rewrites: [combine('subtraction', 20, 1, 19)],
        expression: combine('subtraction', group(combine('multiplication', 6, 20, 120)), 6, 114)}
]};

const division: ArithmeticMethodPairProblem = {kind: 'arithmetic-method-pair', operation: 'division', operands: [156, 12], result: 13, methods: [
    {kind: 'partial-quotients', rewrites: [combine('addition', 120, 36, 156)],
        expression: combine('addition', group(combine('division', 120, 12, 10)), group(combine('division', 36, 12, 3)), 13)},
    {kind: 'successive-division', rewrites: [combine('multiplication', 3, 4, 12)],
        expression: combine('division', group(combine('division', 156, 3, 52)), 4, 13)}
]};

function render(data: ArithmeticMethodPairProblem, isSolutionView: boolean, seed = 0) {
    return renderToStaticMarkup(<OperationsMethodComparisonCore config={{}} payload={{
        viewId: 'operations-method-comparison',
        problem: {type: 'arithmetic', data, labels: []},
        targetLabels: [], seed, isSolutionView
    }} />);
}

describe('compare arithmetic methods', () => {
    it('shows the original calculation, both given rewrites and both exact worked forms in the question', () => {
        const question = render(division, false);
        expect(question).toContain('156 ÷ 12 = 13');
        expect(question).toContain('156 = 120 + 36');
        expect(question).toContain('12 = 3 × 4');
        expect(question).toContain('(120 ÷ 12) + (36 ÷ 12) = 13');
        expect(question).toContain('(156 ÷ 3) ÷ 4 = 13');
        expect(question).toContain('Which method needs fewer calculations after the given rewrites?');
        expect(question).not.toContain('data-role="method-explanation"');
        expect(question).not.toContain('data-role="method-choice"');
    });

    it.each([
        [addition, 'Reordering and grouping the tens together and the ones together leaves the total unchanged.', 'Adding the rounded number instead of 19 adds too much to 36.'],
        [subtraction, 'Trading one ten for ten ones does not change 63.', 'Subtracting the rounded number instead of 27 removes too much from 63.'],
        [multiplication, 'The two parts add to 19. Multiplying 6 by each part', 'Rounding 19 up adds one extra group of 6.'],
        [division, 'Both parts of 156 divide exactly into groups of 12.', 'The two factors multiply to 12. Dividing 156 by one factor']
    ] as const)('explains both methods and counts only the calculations in the given worked forms', (data, firstReason, secondReason) => {
        const solution = render(data, true);
        expect(solution).toContain(firstReason);
        expect(solution).toContain(secondReason);
        expect(solution).toContain('data-role="calculation-count">3 calculations');
        expect(solution).toContain('data-role="calculation-count">2 calculations');
        expect(solution).toContain('Choose Method B to use fewer calculations after the given rewrites.');
    });

    it('tracks the lower count after reversing the visual order', () => {
        const solution = render(addition, true, 1);
        expect(solution).toContain('Method A · Round and compensate');
        expect(solution).toContain('Choose Method A to use fewer calculations after the given rewrites.');
    });

    it('rejects a pair with a wrong original result', () => {
        expect(() => render({...multiplication, result: 115}, false)).toThrow('Expected two coherent methods');
    });
});
