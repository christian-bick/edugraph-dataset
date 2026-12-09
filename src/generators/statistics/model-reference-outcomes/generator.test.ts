import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import generator from './generator.ts';
it.each(['computed', 'simulated'] as const)(
    'certifies the %s sampling distribution and its prespecified tail',
    reference => {
        const enumerated = new Map<string, number[]>(),
            tails = new Set<string>(),
            decisions = new Set<boolean>();
        for (let i = 0; i < 80; i++) {
            setSeed(i);
            const {data: d} = generator.generate({reference});
            const key = [d.sampleSize, d.totalParts, d.successParts].join('/');
            if (!enumerated.has(key)) {
                const counts = Array<number>(d.sampleSize + 1).fill(0);
                for (let code = 0; code < d.totalParts ** d.sampleSize; code++) {
                    let digits = code,
                        hits = 0;
                    for (let j = 0; j < d.sampleSize; j++) {
                        if (digits % d.totalParts < d.successParts) hits++;
                        digits = Math.floor(digits / d.totalParts);
                    }
                    counts[hits]!++;
                }
                enumerated.set(key, counts);
            }
            expect(d.exact).toEqual(enumerated.get(key));
            expect(d.exact.reduce((a, b) => a + b, 0)).toBe(d.exactTotal);
            expect(d.observed.filter(Boolean).length).toBe(d.observedCount);
            expect(d.observed.length).toBe(d.sampleSize);
            const isExtreme = (k: number) =>
                d.tail === 'upper'
                    ? k >= d.observedCount
                    : d.tail === 'lower'
                      ? k <= d.observedCount
                      : Math.abs(k * d.totalParts - d.sampleSize * d.successParts) >=
                        Math.abs(d.observedCount * d.totalParts - d.sampleSize * d.successParts);
            expect(d.simulation).toEqual(d.exact.map((_, k) => d.replicates.filter(v => v === k).length));
            expect(d.simulationExtreme).toBe(d.replicates.filter(isExtreme).length);
            expect(d.exactExtreme).toBe(d.exact.reduce((sum, c, k) => sum + (isExtreme(k) ? c : 0), 0));
            tails.add(d.tail);
            decisions.add(
                (reference === 'computed' ? d.exactExtreme / d.exactTotal : d.simulationExtreme / d.replicates.length) <=
                    0.05
            );
            setSeed(i);
            expect(generator.generate({reference}).data).toEqual(d);
        }
        expect(tails.size).toBe(3);
        expect(decisions.size).toBe(2);
    }
);
it('rejects missing and unknown reference methods', () => {
    for (const cfg of [{}, {reference: 'other'}]) expect(() => generator.generate(cfg as never)).toThrow();
});
