import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {isChanceProcessProblem} from '../../../types/problem-guards/chance-process.ts';
import {ChanceLikelihoodGenerator} from './generator.ts';

it('requires its profile and replays checked finite chance evidence', () => {
    const generator = new ChanceLikelihoodGenerator();
    expect(() => generator.generate({})).toThrow('profile');
    expect(() => generator.generate({profile: 'order-likelihood' as never})).toThrow('Choose the assigned chance interpretation profile.');
    setSeed(26);
    const {data: problem} = generator.generate({profile: 'interpret-likelihood'});
    expect(isChanceProcessProblem(problem)).toBe(true);
    expect(problem.assignment.probability.numerator).toBeLessThanOrEqual(problem.assignment.probability.denominator);
    setSeed(26);
    expect(generator.generate({profile: 'interpret-likelihood'}).data).toEqual(problem);
});
