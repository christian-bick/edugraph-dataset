import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {isPopulationSamplingProblem} from '../../../types/problem-guards/population-sampling.ts';
import {SampleParameterEstimatesGenerator} from './generator.ts';

it('replays the checked infer procedure', () => {
    const generator = new SampleParameterEstimatesGenerator();
    for (const seed of [0, 1, 23]) {
        setSeed(seed);
        const first = generator.generate().data;
        expect(first.profile).toBe('infer');
        expect(isPopulationSamplingProblem(first)).toBe(true);
        setSeed(seed);
        expect(generator.generate().data).toEqual(first);
    }
});

it('adds the population inference evidence only on its explanatory profile', () => {
    const generator = new SampleParameterEstimatesGenerator(),
        kinds = new Set<string>();
    for (let seed = 0; seed < 36; seed++) {
        setSeed(seed);
        const old = generator.generate().data;
        setSeed(seed);
        expect(generator.generate({evidence: 'estimate'}).data).toEqual(old);
        setSeed(seed);
        const {inference, ...common} = generator.generate({evidence: 'inference'}).data;
        expect(common).toEqual(old);
        expect(inference).toEqual({
            parameter: old.estimate.kind === 'mean' ? 'mean-minutes' : 'support-proportion',
            unobservedMembers: old.roster.length - old.estimate.count
        });
        kinds.add(old.estimate.kind);
    }
    expect(kinds.size).toBe(2);
    expect(() => generator.generate({evidence: 'other'} as never)).toThrow();
});
