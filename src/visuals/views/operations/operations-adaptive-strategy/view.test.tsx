import {renderToStaticMarkup} from 'react-dom/server';
import {describe, expect, it} from 'vitest';
import {buildArithmeticAdaptiveStrategy} from '../../../../types/problem-guards/arithmetic-adaptive-strategy.ts';
import type {ArithmeticAdaptiveStrategyProblem} from '../../../../types/problems.ts';
import {OperationsAdaptiveStrategyCore} from './view.tsx';

const render = (data: ArithmeticAdaptiveStrategyProblem, isSolutionView: boolean): string => renderToStaticMarkup(
    <OperationsAdaptiveStrategyCore config={{}} payload={{
        problem: {type: 'arithmetic', data, labels: []}, viewId: 'operations-adaptive-strategy',
        targetLabels: [], seed: 1, isSolutionView
    }} />
);

describe('choose and use an arithmetic shortcut', () => {
    it.each([
        ['complete-ten', [27, 35], '27 + 35', '(27 + 3) + (35 − 3)', 'bring 27 up to 30', '30 + 32 = 62'],
        ['add-by-compensation', [36, 29], '36 + 29', '(36 + 30) − 1', '29 is only 1 away', '66 − 1 = 65'],
        ['subtract-by-counting-up', [64, 39], '64 − 39', '(40 − 39) + (64 − 40)', 'jump 1 to the next ten', '1 + 24 = 25'],
        ['subtract-by-equal-adjustment', [62, 38], '62 − 38', '(62 + 2) − (38 + 2)', 'Make 38 into the easier number 40', '64 − 40 = 24'],
        ['multiply-by-distribution', [24, 13], '24 × 13', '(20 × 13) + (4 × 13)', 'Split 24 into tens and ones', '260 + 52 = 312'],
        ['multiply-by-doubling-and-halving', [25, 6], '25 × 6', '(25 × 2) × (6 ÷ 2)', 'Because 6 is even, halve it to 3', '50 × 3 = 150'],
        ['divide-by-splitting', [84, 7], '84 ÷ 7', '(70 ÷ 7) + (14 ÷ 7)', 'Split 84 into two multiples of 7', '10 + 2 = 12'],
        ['divide-by-scaling', [72, 8], '72 ÷ 8', '(72 ÷ 4) ÷ (8 ÷ 4)', 'make the divisor 2', '18 ÷ 2 = 9']
    ] as const)('presents the operand fit and exact work for %s only in solution', (strategy, operands, original, rewrite, cue, lastStep) => {
        const data = buildArithmeticAdaptiveStrategy(strategy, operands)!;
        const question = render(data, false);
        expect(question).toContain(`${original} = ?`);
        expect(question).toContain('Choose a shortcut that fits these numbers.');
        expect(question).toContain('Rewrite the calculation, show your steps, and find the result.');
        expect(question).not.toContain('data-role="adaptive-strategy-work"');
        expect(question).not.toContain(rewrite);
        expect(question).not.toContain(lastStep);

        const solution = render(data, true);
        expect(solution).toContain(`${original} = ${data.result}`);
        expect(solution).toContain(`${original} = ${rewrite}`);
        expect(solution).toContain(cue);
        expect(solution).toContain(lastStep);
        expect(solution.match(/data-role="strategy-step"/g)?.length).toBeGreaterThan(1);
    });

    it('rejects a rewritten calculation with false mathematical evidence', () => {
        const data = buildArithmeticAdaptiveStrategy('complete-ten', [27, 35])!;
        expect(() => render({...data, rewrite: {...data.rewrite, value: data.result + 1}}, true)).toThrow('checked equivalent rewrite');
    });
});
