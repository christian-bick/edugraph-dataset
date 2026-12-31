import {renderToStaticMarkup} from 'react-dom/server';
import {describe, expect, it} from 'vitest';
import type {StandardMultiplicationProblem} from '../../../../types/problems.ts';
import {multiplicationCase} from '../standard-multiplication-fixtures.ts';
import {OperationsMultiplicationStandardAlgorithmExplanationCore} from './view.tsx';

const render = (data: StandardMultiplicationProblem, isSolutionView: boolean): string => renderToStaticMarkup(
    <OperationsMultiplicationStandardAlgorithmExplanationCore config={{}} payload={{
        problem: {type: 'arithmetic', data, labels: []}, viewId: 'operations-multiplication-standard-algorithm-explanation',
        targetLabels: [], seed: 13, isSolutionView
    }} />
);

const visible = (markup: string): string => markup.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ');

describe('written multiplication explanation', () => {
    it('shows completed multiplication and sum carries in both modes while withholding the explanation in Question', () => {
        const data = multiplicationCase(347, 26);
        const question = render(data, false);
        const solution = render(data, true);
        for (const markup of [question, solution]) {
            expect(markup).toContain('347 × 26 = 9,022');
            expect(visible(markup)).toContain('2 0 8 2');
            expect(visible(markup)).toContain('6 9 4 0');
            expect(visible(markup)).toContain('Carry for ×6');
            expect(visible(markup)).toContain('Sum carries');
            expect(markup).not.toContain('Unresolved digit');
            expect(markup).not.toContain('Unresolved carry');
        }
        expect(visible(question)).toContain('Explain why each row starts with the ones, what any carries mean');
        expect(question).not.toContain('data-role="multiplication-explanation"');
        expect(question).not.toContain('text-emerald-');
        expect(solution.split('data-role="multiplication-explanation"')[0]).not.toContain('text-emerald-900');
        expect(visible(solution)).toContain('Write 2 there and carry 4 to the tens column');
        expect(visible(solution)).toContain('694 × 10 = 6,940');
        expect(visible(solution)).toContain('26 = 6 + 20');
        expect(visible(solution)).toContain('8 + 4 = 12 in the tens column');
        expect(visible(solution)).toContain('2,082 + 6,940 = 9,022');
    });

    it('retains the zero multiplier row and explains the next nonzero place shift', () => {
        const solution = visible(render(multiplicationCase(347, 206), true));
        expect(solution).toContain('tens × 0');
        expect(solution).toContain('694 × 100 = 69,400');
        expect(solution).toContain('2,082 + 0 + 69,400 = 71,482');
    });

    it('explains place alignment for a calculation without carries', () => {
        const solution = visible(render(multiplicationCase(11, 11), true));
        expect(solution).toContain('no multiplication carry is needed');
        expect(solution).toContain('11 × 10 = 110');
        expect(solution).toContain('11 + 110 = 121');
    });

    it('rejects inconsistent partial rows through the shared validator', () => {
        const data = multiplicationCase(347, 26);
        expect(() => render({...data, product: 9_021}, false)).toThrow('inconsistent');
    });
});
