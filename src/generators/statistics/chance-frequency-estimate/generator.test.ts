import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {isChanceProcessProblem} from '../../../types/problem-guards/chance-process.ts';
import {ChanceFrequencyEstimateGenerator} from './generator.ts';

it.each(['estimate-observed', 'estimate-simulated'] as const)('replays exact chance frequencies for %s', profile => {
    const generator = new ChanceFrequencyEstimateGenerator();
    expect(() => generator.generate({})).toThrow('profile');
    const seen = new Set<string>();
    for (let seed = 0; seed < 32; seed++) {
        setSeed(seed);
        const result = generator.generate({profile});
        if (!result && profile === 'estimate-simulated') continue;
        expect(isChanceProcessProblem(result?.data)).toBe(true);
        expect(result?.data.profile).toBe(profile);
        setSeed(seed);
        expect(generator.generate({profile})).toEqual(result);
        seen.add(JSON.stringify(result));
    }
    expect(seen.size).toBeGreaterThan(16);
});
