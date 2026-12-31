import {renderToStaticMarkup} from 'react-dom/server';
import {describe, expect, it} from 'vitest';
import type {FractionalUnitPartsProblem} from '../../../../types/problems.ts';
import {MeasureFractionInterpretationCore} from './view.tsx';

const litre: FractionalUnitPartsProblem = {
    kind: 'fractional-unit-parts', unit: 'litre', fraction: {numerator: 3, denominator: 4}
};

function render(isSolutionView: boolean, data = litre) {
    return renderToStaticMarkup(<MeasureFractionInterpretationCore config={{}} payload={{
        viewId: 'measure-fraction-interpretation', problem: {type: 'measurement', data, labels: []}, targetLabels: [],
        seed: 1, isSolutionView
    }} />);
}

describe('fractional measure interpretation', () => {
    it('asks the learner to interpret the given fraction with no parts highlighted', () => {
        const html = render(false);
        expect(html).toContain('3 over 4 of one litre');
        expect(html).toContain('One litre divided into 4 equal parts');
        expect(html).toContain('Explain what the top and bottom numbers');
        expect(html).not.toContain('data-selected');
        expect(html).not.toContain('Quarter of 1 L');
    });

    it('highlights three equal quarters and explains the whole, parts and measured result', () => {
        const html = render(true);
        expect(html.match(/data-selected="true"/g)).toHaveLength(3);
        expect(html).toContain('The denominator 4 tells us to divide one litre into 4 equal parts.');
        expect(html.match(/Quarter of 1 L/g)).toHaveLength(4);
        expect(html).toContain('The numerator 3 tells us to take 3 of those parts');
    });

    it.each([['hour', 'h'], ['metre', 'm']] as const)
        ('keeps the correct unit for a half %s', (unit, abbreviation) => {
            const html = render(true, {...litre, unit, fraction: {numerator: 1, denominator: 2}});
            expect(html.match(/data-selected="true"/g)).toHaveLength(1);
            expect(html).toContain(`Half of 1 ${abbreviation}`);
        });

    it('rejects a three-halves fraction', () => {
        expect(() => render(true, {...litre, fraction: {numerator: 3, denominator: 2}} as never)).toThrow('Expected the fraction and its component parts');
    });
});
