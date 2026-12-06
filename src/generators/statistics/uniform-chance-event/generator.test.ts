import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {isChanceProcessProblem} from '../../../types/problem-guards/chance-process.ts';
import {UniformChanceEventGenerator} from './generator.ts';

it('requires its profile and replays checked finite chance evidence', () => {
    const generator = new UniformChanceEventGenerator();
    expect(() => generator.generate({})).toThrow('profile');
    setSeed(26);
    const {data: problem} = generator.generate({profile: 'uniform-event-probability'});
    expect(isChanceProcessProblem(problem)).toBe(true);
    expect(problem.countLaw.favorableCount).toBe(problem.assignment.outcomeIndices.length);
    expect(problem.countLaw.totalCount).toBe(problem.experiment.outcomes.length);
    setSeed(26);
    expect(generator.generate({profile: 'uniform-event-probability'}).data).toEqual(problem);
});

it('rejects the model-construction profile for an event probability', () => {
    const generator = new UniformChanceEventGenerator();
    expect(() => generator.generate({profile: 'construct-uniform-model'} as never))
        .toThrow('Choose the equal-likelihood event profile.');
});
