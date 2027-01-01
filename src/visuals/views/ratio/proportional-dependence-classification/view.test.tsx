import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import type {ProportionalDependencePairProblem} from '../../../../types/proportional-dependence-pair.ts';
import {ProportionalDependenceClassificationCore} from './view.tsx';

const data: ProportionalDependencePairProblem = {
    kind: 'proportional-dependence-pair', inverseFirst: true,
    direct: {rate: 5, rows: [[2, 10], [4, 20], [8, 40]]},
    inverse: {product: 32, rows: [[2, 16], [4, 8], [8, 4]]}
};
const render = (isSolutionView: boolean) => renderToStaticMarkup(<ProportionalDependenceClassificationCore payload={{
    problem: {type: 'arithmetic', data, labels: []}, viewId: 'proportional-dependence-classification', targetLabels: [], seed: 1, isSolutionView
}} />);

it('retains the given row and then checks each constant across the completed table', () => {
    const outputs = (html: string) => Array.from(html.matchAll(/data-role="recorded-output"[^>]*>([^<]*)<\/td>/g), match => match[1]);
    expect(outputs(render(false))).toEqual(['16', '', '', '10', '', '']);
    const solution = render(true);
    expect(outputs(solution)).toEqual(['16', '8', '4', '10', '20', '40']);
    expect(solution).toContain('2 × 16 = 4 × 8 = 8 × 4 = 32');
    expect(solution).toContain('10 ÷ 2 = 20 ÷ 4 = 40 ÷ 8 = 5');
});
