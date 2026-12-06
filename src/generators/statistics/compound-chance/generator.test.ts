import {expect, it} from 'vitest';
import {GeneratorValidationError} from '../../../lib/errors.ts';
import {random, setSeed} from '../../../lib/random.ts';
import {isCompoundChanceProblem} from '../../../types/problem-guards/compound-chance.ts';
import {CompoundChanceGenerator} from './generator.ts';
import {compoundEstimateProfiles} from '../compound-chance-profiles.ts';

it('replays all three estimate profiles and validates their complete evidence', () => {
    const generator = new CompoundChanceGenerator();
    expect(() => generator.generate({})).toThrow(GeneratorValidationError);
    expect(() => generator.generate({profile: 'probability' as never})).toThrow(GeneratorValidationError);
    for (const [, profile] of compoundEstimateProfiles) {
        setSeed(70);
        const first = generator.generate({profile});
        expect(first, profile).not.toBeNull();
        expect(isCompoundChanceProblem(first?.data), profile).toBe(true);
        setSeed(70);
        expect(generator.generate({profile})).toEqual(first);
    }
});

it('feeds the simulations unbiased seeded decimal digits without removing discarded or unfinished inputs', () => {
    const generator = new CompoundChanceGenerator();
    for (const [profile, length] of [['estimate-fixed', 16], ['estimate-stopped', 18], ['estimate-card', 25]] as const) {
        const distinctTapes = new Set<string>();
        for (let seed = 0; seed < 32; seed++) {
            setSeed(seed);
            const expected = Array.from({length}, () => Math.floor(random() * 10));
            setSeed(seed);
            const drawn = generator.generate({profile});
            expect(drawn?.data.profile).toBe('estimate');
            if (drawn?.data.profile !== 'estimate') throw new Error('Expected completed trial evidence.');
            expect(drawn.data.tape).toEqual(expected);
            distinctTapes.add(drawn.data.tape.join(''));
        }
        expect(distinctTapes.size).toBe(32);
    }
});
