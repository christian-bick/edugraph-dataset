import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {isChanceProcessProblem} from '../../../types/problem-guards/chance-process.ts';
import {ChanceEventOrderGenerator} from './generator.ts';

it('requires its profile and replays checked finite chance evidence', () => {
    const generator = new ChanceEventOrderGenerator();
    expect(() => generator.generate({})).toThrow('profile');
    expect(() => generator.generate({profile: 'interpret-likelihood' as never})).toThrow('Choose the event likelihood ordering profile.');
    setSeed(26);
    const {data: problem} = generator.generate({profile: 'order-likelihood'});
    expect(isChanceProcessProblem(problem)).toBe(true);
    expect(problem.ascending.flat().sort()).toEqual(problem.assignments.map(({id}) => id).sort());
    expect(problem.ascending.some(group => group.length > 1)).toBe(true);
    setSeed(26);
    expect(generator.generate({profile: 'order-likelihood'}).data).toEqual(problem);
});
