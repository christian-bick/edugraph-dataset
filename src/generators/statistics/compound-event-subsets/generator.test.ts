import {expect, it} from 'vitest';
import {GeneratorValidationError} from '../../../lib/errors.ts';
import {getRandomState, setSeed} from '../../../lib/random.ts';
import {isCompoundChanceProblem} from '../../../types/problem-guards/compound-chance.ts';
import {CompoundEventSubsetsGenerator} from './generator.ts';

const generator = new CompoundEventSubsetsGenerator();

it.each(['identify-dice', 'identify-card'] as const)('generates varied valid instances and replays the seeded %s profile', profile => {
    const distinct = new Set<string>();
    for (let seed = 0; seed < 32; seed++) {
        setSeed(seed);
        const sample = generator.generate({profile});
        const continuation = getRandomState();
        expect(isCompoundChanceProblem(sample.data)).toBe(true);
        distinct.add(JSON.stringify(sample.data));
        setSeed(seed);
        expect(generator.generate({profile})).toEqual(sample);
        expect(getRandomState()).toBe(continuation);
    }
    expect(distinct.size).toBeGreaterThan(3);
});

it('rejects an absent profile', () => {
    expect(() => generator.generate({})).toThrow(GeneratorValidationError);
});

it('retains the universe and records overlapping and exclusive members of both events', () => {
    for (let seed = 0; seed < 40; seed++) {
        for (const profile of ['attributes', 'union', 'intersection', 'complement'] as const) {
            setSeed(seed * 917);
            const data = generator.generate({profile}).data;
            if (!data || !('operation' in data)) throw new Error('Expected set description data.');
            const {first, second, universe, highlight, excluded, threshold} = data;
            expect(first).toEqual(universe.filter(n => n % 2 === 0));
            expect(second).toEqual(universe.filter(n => n >= threshold));
            expect(first.some(n => second.includes(n))).toBe(true);
            expect(first.some(n => !second.includes(n))).toBe(true);
            expect(second.some(n => !first.includes(n))).toBe(true);
            const named = excluded === 'A' ? first : second;
            const expected = {
                attributes: named,
                union: universe.filter(n => first.includes(n) || second.includes(n)),
                intersection: first.filter(n => second.includes(n)),
                complement: universe.filter(n => !named.includes(n))
            };
            expect(highlight).toEqual(expected[profile]);
        }
    }
});
