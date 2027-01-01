import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import {FiniteRandomVariableGenerator} from '../../../../generators/statistics/finite-random-variable/generator.ts';
import type {FiniteRandomVariableProblem} from '../../../../types/random-variable-problems.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {DiscreteScoreSpreadCore} from './view.tsx';

it('requires a valid distribution and finite rational deviations', () => {
    const {data} = new FiniteRandomVariableGenerator().generate({evidence: 'given-spread'});
    const render = (problemData: FiniteRandomVariableProblem) => renderToStaticMarkup(<DiscreteScoreSpreadCore payload={{
        viewId: 'discrete-score-spread', problem: {type: 'statistics', data: problemData, labels: []},
        seed: 1, targetLabels: [], isSolutionView: true
    }} />);
    expect(render(data)).toContain('standard deviation');
    expect(() => render({...data, total: 0})).toThrow(ViewValidationError);
    expect(() => render({...data, spread: {...data.spread!, rows: []}})).toThrow(ViewValidationError);
    expect(() => render({...data, spread: {...data.spread!, variance: {numerator: 1, denominator: 0}}})).toThrow(ViewValidationError);
    expect(() => render(undefined as never)).toThrow(ViewValidationError);
});
