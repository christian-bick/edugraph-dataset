import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import type {PairedFunctionRelationsProblem} from '../../../types/functions-and-bivariate-statistics.ts';
import {affineRule} from '../../../types/problem-guards/functions-and-bivariate-statistics.ts';
import {FunctionPropertyComparison, ProportionalRateComparison} from './paired-function-comparison.tsx';

const rule = affineRule(4, 0, [0, 1, 2, 5]);
const data: PairedFunctionRelationsProblem = {
    kind: 'paired-function-relations', property: 'unit-rate',
    first: rule, second: rule, comparison: 0, interval: [0, 5]
};

it('derives equal trip rates from the assigned table and verbal sources in both seeded orders', () => {
    const render = (seed: number) => renderToStaticMarkup(
        <ProportionalRateComparison data={data} forms={['table', 'description']} seed={seed} solved />
    );
    expect(render(0)).toContain('Trip 2. <span>The description gives an increase of 4 per input unit. Its rate is 4 km/h.');
    expect(render(1)).toContain('Trip 2. <span>From the first and last rows, (20 − 0) ÷ (5 − 0) = 4 km/h.');
    expect(render(0)).toContain('The rates are equal.');
});

it('makes the marked graph endpoints readable from the axes and reserves the quotient for the solution', () => {
    const dec = affineRule(-2, 3, [0, 1, 2, 5]);
    const functions = {...data, property: 'rate', first: dec, comparison: -1} as const;
    const render = (solved: boolean) => renderToStaticMarkup(
        <FunctionPropertyComparison data={functions} forms={['graph', 'equation']} seed={0} solved={solved} />
    );
    const question = render(false);
    const solution = render(true);
    expect(question.match(/<rect /g)).toHaveLength(2);
    expect(question).toContain('>-7</text>');
    expect(question).toContain('>3</text>');
    expect(question).not.toContain('(5, -7)');
    expect(question).not.toContain('rise ÷ run');
    expect(solution).toContain('Function 1. <span>Using the marked endpoints, rise ÷ run = (-7 − 3) ÷ (5 − 0) = -2.');
    expect(solution).toContain('Function 2. <span>The equation has a constant rate of 4, the coefficient of x.');
    expect(solution).toContain('Function 2 has the greater average rate.');
});
