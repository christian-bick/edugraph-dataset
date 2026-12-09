import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import generator from './generator.ts';

it('generates exact joint partitions with positive denominators and both independence decisions', () => {
    const independence = new Set<boolean>();
    const addition = new Set<boolean>();
    const direction = new Set<boolean>();
    for (let seed = 1; seed <= 80; seed++) {
        for (const profile of ['independence', 'conditional', 'combined', 'classical', 'addition', 'multiplication'] as const) {
            setSeed(seed * 7129);
            const {data} = generator.generate({profile});
            const {both, onlyA, onlyB, neither, reversed} = data;
            const a = both + onlyA;
            const b = both + onlyB;
            const total = a + onlyB + neither;
            expect([both, onlyA, onlyB, neither].every(count => Number.isInteger(count) && count >= 0)).toBe(true);
            expect(a).toBeGreaterThan(0);
            expect(b).toBeGreaterThan(0);
            expect(a + b - both).toBeLessThan(total);
            expect(data.profile).toBe(profile);
            if (profile === 'independence') independence.add(total * both === a * b);
            if (profile === 'addition') addition.add(both > 0);
            if (profile === 'classical') direction.add(reversed);
        }
    }
    expect(independence).toEqual(new Set([true, false]));
    expect(addition).toEqual(new Set([true, false]));
    expect(direction).toEqual(new Set([true, false]));
});
