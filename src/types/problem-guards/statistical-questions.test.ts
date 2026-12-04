import {expect, it} from 'vitest';
import {literalStatisticalQuestionsProblem} from '../../visuals/views/statistics/statistical-question-fixtures.ts';
import {isStatisticalQuestionsProblem} from './statistical-questions.ts';

it('requires distinct investigation identities in a statistical question', () => {
    const problem = literalStatisticalQuestionsProblem;
    expect(isStatisticalQuestionsProblem(problem)).toBe(true);
    expect(isStatisticalQuestionsProblem({...problem,
        investigations: [...problem.investigations, problem.investigations[0]]})).toBe(false);
});
