import {describe, expect, it} from 'vitest';
import {buildArithmeticAdaptiveStrategy, isArithmeticAdaptiveStrategyProblem} from './arithmetic-adaptive-strategy.ts';

const valid = buildArithmeticAdaptiveStrategy('add-by-compensation', [46, 39])!;

describe('arithmetic adaptation guard', () => {
    it('reconstructs the exact rewrite of the same original operands', () => {
        expect(valid.operation).toBe('addition');
        expect(valid.result).toBe(85);
        expect(valid.rewrite).toMatchObject({
            kind: 'operation',
            operation: 'subtraction',
            left: {kind: 'group', expression: {kind: 'operation', operation: 'addition', value: 86}},
            right: {kind: 'number', value: 1},
            value: 85
        });
        expect(isArithmeticAdaptiveStrategyProblem(valid)).toBe(true);
    });

    it.each([
        null, [], {}, {...valid, kind: 'other'}, {...valid, strategy: 'explain'}, {...valid, operation: 'division'},
        {...valid, strategy: 'complete-ten'}, {...valid, operands: [46]}, {...valid, operands: [, 39]},
        {...valid, operands: [46, 0]}, {...valid, result: 84}, {...valid, rewrite: null},
        {...valid, rewrite: {kind: 'number', value: 85}},
        {...valid, rewrite: {...valid.rewrite, right: {kind: 'number', value: 2}}}
    ])('rejects malformed, mislabeled and inconsistent math %#', value => {
        expect(isArithmeticAdaptiveStrategyProblem(value)).toBe(false);
    });

    it('rejects degenerate and nonintegral adaptation attempts', () => {
        expect(buildArithmeticAdaptiveStrategy('complete-ten', [30, 21])).toBeUndefined();
        expect(buildArithmeticAdaptiveStrategy('multiply-by-doubling-and-halving', [25, 3])).toBeUndefined();
        expect(buildArithmeticAdaptiveStrategy('divide-by-scaling', [32, 2])).toBeUndefined();
        expect(buildArithmeticAdaptiveStrategy('divide-by-scaling', [32, 0])).toBeUndefined();
        expect(buildArithmeticAdaptiveStrategy('subtract-by-equal-adjustment', [25, 25])).toBeUndefined();
        expect(buildArithmeticAdaptiveStrategy('divide-by-splitting', [48, 7])).toBeUndefined();
    });
});
