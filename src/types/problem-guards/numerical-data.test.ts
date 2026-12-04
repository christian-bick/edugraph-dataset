import {expect, it} from 'vitest';
import {buildNumericalDataProblem} from '../../generators/statistics/numerical-data-helpers.ts';
import {literalObservationInput} from '../../visuals/views/statistics/data-context-fixtures.ts';
import {isNumericalDataProblem} from './numerical-data.ts';

it('checks the supplied sample size against the observations', () => {
    const problem = buildNumericalDataProblem(literalObservationInput);
    expect(isNumericalDataProblem(problem)).toBe(true);
    expect(isNumericalDataProblem({...problem, summary: {...problem.summary, count: 0}})).toBe(false);
});
