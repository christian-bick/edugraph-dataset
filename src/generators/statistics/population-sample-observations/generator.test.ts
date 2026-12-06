import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {isPopulationSamplingProblem} from '../../../types/problem-guards/population-sampling.ts';
import {PopulationSampleObservationsGenerator} from './generator.ts';

it('replays the checked explain procedure', () => {
    const generator = new PopulationSampleObservationsGenerator();
    for (const seed of [0, 1, 23]) {
        setSeed(seed);
        const first = generator.generate().data;
        expect(first.profile).toBe('explain');
        expect(isPopulationSamplingProblem(first)).toBe(true);
        setSeed(seed);
        expect(generator.generate().data).toEqual(first);
    }
});
