import {renderToStaticMarkup} from 'react-dom/server';
import {describe, expect, it} from 'vitest';
import type {ScaledArithmeticFactProblem} from '../../../../types/problems.ts';
import {ScaledFactsCore} from './view.tsx';

const data: ScaledArithmeticFactProblem = {
    strategy: 'scaled-fact-transfer', operation: 'division', knownFact: {operands: [12, 3], result: 4},
    derivedOperands: [120_000, 3], answer: 40_000, placeShifts: [4, 0, 4]
};

function render(isSolutionView: boolean, problemData = data): string {
    return renderToStaticMarkup(<ScaledFactsCore config={{}} payload={{
        viewId: 'operations-scaled-facts', problem: {type: 'arithmetic', data: problemData, labels: []}, targetLabels: [],
        seed: 1, isSolutionView
    }} />);
}

describe('place-value fact transfer view', () => {
    it('preserves the given fact and asks the learner to compare changes and calculate', () => {
        const html = render(false);
        expect(html).toContain('12 ÷ 3 = 4');
        expect(html).toMatch(/120.000 ÷ 3 = \?/);
        expect(html).toContain('Which terms change? Use the basic fact to find the missing result.');
        expect(html).not.toContain('term-change');
        expect(html).not.toContain('bg-emerald-50');
        expect(html).not.toMatch(/40.000/);
    });

    it('completes the solution and accounts for both changed and unchanged terms', () => {
        const html = render(true);
        expect(html).toMatch(/120.000 ÷ 3 = 40.000/);
        expect(html).toContain('bg-emerald-50');
        expect(html).toMatch(/12 × 10.000 = 120.000/);
        expect(html).toMatch(/4 × 10.000 = 40.000/);
        expect(html).toContain('3 stays the same');
        expect(html).toContain('Quotient');
    });

    it('rejects incoherent equations and decimal shifts', () => {
        expect(() => render(true, {...data, placeShifts: [5, 0, 4]})).toThrow('Expected two correct same-operation facts');
        expect(() => render(false, {...data, answer: 70_000})).toThrow('Expected two correct same-operation facts');
    });
});
