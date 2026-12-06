import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {isPopulationSamplingProblem} from '../../../types/problem-guards/population-sampling.ts';
import {PopulationSamplingFramesGenerator} from './generator.ts';

it('replays the checked compare procedure', () => {
    const generator = new PopulationSamplingFramesGenerator();
    for (const seed of [0, 1, 23]) {
        setSeed(seed);
        const first = generator.generate().data;
        expect(first.profile).toBe('compare');
        expect(isPopulationSamplingProblem(first)).toBe(true);
        setSeed(seed);
        expect(generator.generate().data).toEqual(first);
    }
});
