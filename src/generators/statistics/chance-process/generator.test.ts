import {expect, it} from 'vitest';
import {GeneratorValidationError} from '../../../lib/errors.ts';
import {setSeed} from '../../../lib/random.ts';
import {isChanceProcessProblem} from '../../../types/problem-guards/chance-process.ts';
import {ChanceProcessGenerator} from './generator.ts';
import {chanceProfiles} from './spec.ts';

it('requires a valid finite chance profile and replays its exact evidence', () => {
    const generator = new ChanceProcessGenerator();
    expect(() => generator.generate({})).toThrow(GeneratorValidationError);
    expect(() => generator.generate({profile: 'spinner' as never})).toThrow(GeneratorValidationError);
    for (const [, profile] of chanceProfiles) {
        const seen = new Set<string>();
        for (let seed = 0; seed < 32; seed++) {
            setSeed(seed);
            const first = generator.generate({profile});
            if (!first && profile === 'estimate-simulated') continue;
            expect(isChanceProcessProblem(first?.data)).toBe(true);
            expect(first?.data.profile).toBe(profile);
            setSeed(seed);
            expect(generator.generate({profile})).toEqual(first);
            seen.add(JSON.stringify(first));
        }
        const uniform = profile === 'construct-uniform-model' || profile === 'uniform-event-probability';
        expect(seen.size).toBeGreaterThan(uniform ? 1 : 16);
    }
});
