import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import generator from './generator.ts';
it.each(['mean', 'proportion', 'randomization'] as const)('recomputes every balanced null allocation for %s', profile => {
    const decisions = new Set<boolean>(),
        tails = new Set<string>(),
        contrasts = new Set<number>();
    for (let seed = 0; seed < 45; seed++) {
        setSeed(seed);
        const {data: d} = generator.generate({profile});
        const total = d.outcomes.reduce((a, b) => a + b, 0),
            m = d.groupSize;
        const contrast = (allocation: readonly number[]) => {
            expect(new Set(allocation).size).toBe(m);
            expect(allocation.every(i => i >= 0 && i < 2 * m)).toBe(true);
            return 2 * allocation.reduce((a, i) => a + d.outcomes[i]!, 0) - total;
        };
        expect(contrast(d.assignedA)).toBe(d.difference);
        expect(d.groups[0]).toEqual(d.assignedA.map(i => d.outcomes[i]));
        expect(d.allocations.map(contrast)).toEqual(d.differences);
        expect(d.reference.flatMap(c => Array(c.count).fill(c.difference))).toEqual(
            [...d.differences].sort((a, b) => a - b)
        );
        const count = d.differences.filter(v =>
            d.tail === 'less'
                ? v <= d.difference
                : d.tail === 'greater'
                  ? v >= d.difference
                  : Math.abs(v) >= Math.abs(d.difference)
        ).length;
        expect(d.extreme).toBe(count);
        expect(d.significant).toBe((1 + count) / (d.allocations.length + 1) <= 0.05);
        decisions.add(d.significant);
        tails.add(d.tail);
        contrasts.add(Math.sign(d.difference));
        setSeed(seed);
        expect(generator.generate({profile}).data).toEqual(d);
    }
    expect(tails.size).toBe(3);
    expect(decisions.size).toBe(2);
    expect(contrasts.size).toBe(3);
});
it('rejects invalid contrasts', () => {
    for (const cfg of [{}, {profile: 'range'}]) expect(() => generator.generate(cfg as never)).toThrow();
});
