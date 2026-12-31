import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import {ScientificContextFormChoiceCore} from './view.tsx';

const render = (purpose: 'scale-comparison' | 'direct-entry', isSolutionView: boolean) =>
    renderToStaticMarkup(<ScientificContextFormChoiceCore config={{}} payload={{
        problem: {
            type: 'arithmetic', labels: [], data: {
                kind: 'scientific-calculator', value: {coefficient: 4.2, exponent: 5, decimal: '420000'}, purpose
            }
        }, viewId: 'scientific-context-form-choice', targetLabels: [], seed: 1, isSolutionView
    }} />);

it('gives the ordinary value and chooses the compact form for the comparison chart', () => {
    const question = render('scale-comparison', false);
    expect(question).toContain('420000');
    expect(question).not.toContain('chosen-notation');
    expect(question).not.toContain('<sup>5</sup>');
    const solution = render('scale-comparison', true);
    expect(solution).toContain('chosen-notation');
    expect(solution).toContain('<sup>5</sup>');
    expect(solution).toContain('comparing scales');
});

it('gives the scientific value and chooses the ordinary value for direct entry', () => {
    const question = render('direct-entry', false);
    expect(question).toContain('<sup>5</sup>');
    expect(question).not.toContain('420000');
    const solution = render('direct-entry', true);
    expect(solution).toContain('420000');
    expect(solution).toContain('fits the entry box');
});
