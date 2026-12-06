import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {isChanceProcessProblem} from '../../../types/problem-guards/chance-process.ts';
import {UniformChanceModelGenerator} from './generator.ts';

it('requires its profile and replays checked finite chance evidence', () => {
    const generator = new UniformChanceModelGenerator();
    expect(() => generator.generate({})).toThrow('profile');
    setSeed(26);
    const {data: problem} = generator.generate({profile: 'construct-uniform-model'});
    expect(isChanceProcessProblem(problem)).toBe(true);
    expect(problem.totalProbability).toEqual({numerator: 1, denominator: 1});
    expect(problem.experiment.outcomes.every(({probability}) => probability.denominator === problem.experiment.outcomes.length)).toBe(true);
    setSeed(26);
    expect(generator.generate({profile: 'construct-uniform-model'}).data).toEqual(problem);
});

it('rejects the event-probability profile for model construction', () => {
    const generator = new UniformChanceModelGenerator();
    expect(() => generator.generate({profile: 'uniform-event-probability'} as never))
        .toThrow('Choose the equal-likelihood model profile.');
});
