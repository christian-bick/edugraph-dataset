import {expect, it} from 'vitest';
import {createCanonicalNumericRange, hasCanonicalRangeWitness} from '../../../lib/canonical-numeric-range.ts';
import {buildArithmeticAdaptiveStrategy, isArithmeticAdaptiveStrategyProblem} from '../../../types/problem-guards/arithmetic-adaptive-strategy.ts';
import type {NumericalExpressionNode} from '../../../types/problems.ts';
import {arithmeticAdaptations} from './domain.ts';

function quantities(node: NumericalExpressionNode): number[] {
    if (node.kind === 'number') return [node.value];
    if (node.kind === 'group') return quantities(node.expression);
    return [node.value, ...quantities(node.left), ...quantities(node.right)];
}

it.each([
    ['addition', 100, 2], ['subtraction', 100, 2], ['multiplication', 1000, 1], ['division', 100, 1]
] as const)('proves range, widths, variant distinction and equivalence for every %s frame',
    (operation, upperBound, smallestWidth) => {
        const keys = new Set<string>();
        const range = createCanonicalNumericRange(upperBound);
        const variants = arithmeticAdaptations[operation];
        expect(variants).toHaveLength(2);
        for (const [strategy, candidates] of variants) {
            expect(candidates.length).toBeGreaterThanOrEqual(8);
            for (const operands of candidates) {
                expect(keys.has(operands.join(','))).toBe(false);
                keys.add(operands.join(','));
                const problem = buildArithmeticAdaptiveStrategy(strategy, operands);
                expect(isArithmeticAdaptiveStrategyProblem(problem)).toBe(true);
                if (!problem) throw new Error('Expected exact rewrite.');
                expect(problem.operation).toBe(operation);
                const [left, right] = operands;
                expect(String(Math.min(left, right))).toHaveLength(smallestWidth);
                expect(String(Math.max(left, right))).toHaveLength(2);
                const seen = [...operands, problem.result, ...quantities(problem.rewrite)];
                expect(seen.every(value => Number.isSafeInteger(value) && value > 0)).toBe(true);
                expect(hasCanonicalRangeWitness(seen, range)).toBe(true);
                switch (strategy) {
                    case 'complete-ten':
                        expect(left % 10).toBeGreaterThanOrEqual(7);
                        break;
                    case 'add-by-compensation':
                    case 'subtract-by-counting-up':
                    case 'subtract-by-equal-adjustment':
                        expect(right % 10).toBeGreaterThanOrEqual(6);
                        break;
                    case 'multiply-by-distribution':
                        expect(left % 10).toBeGreaterThan(0);
                        expect(left % 10).toBeLessThan(5);
                        break;
                    case 'multiply-by-doubling-and-halving':
                        expect(2 * left % 10).toBe(0);
                        expect(right % 2).toBe(0);
                        break;
                    case 'divide-by-splitting':
                        expect(problem.result).toBeGreaterThan(10);
                        expect(problem.result).toBeLessThan(15);
                        break;
                    case 'divide-by-scaling':
                        expect(right % 2).toBe(0);
                        expect(left % (right / 2)).toBe(0);
                        break;
                }
            }
        }
    });
