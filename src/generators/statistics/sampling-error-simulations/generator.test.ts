import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import generator from './generator.ts';
it.each(['mean', 'proportion'] as const)('computes the smallest simulated %s margin, including ties', statistic => {
    for (let i = 0; i < 60; i++) {
        setSeed(i);
        const {data: d} = generator.generate({statistic});
        const [lo, hi] = d.outcomes,
            n = d.sampleSize;
        expect(d.parameter).toBe(n * (lo + (hi - lo) * d.highProbability));
        const values = d.simulatedEstimates;
        expect(values.length).toBe(80);
        for (const sum of values) expect((sum - lo * n) / (hi - lo)).toBe(Math.trunc((sum - lo * n) / (hi - lo)));
        const sorted = values.map(v => Math.abs(v - d.parameter)).sort((a, b) => a - b);
        expect(d.radius).toBe(sorted[Math.ceil((values.length * d.coveragePercent) / 100) - 1]);
        expect(d.belowRadius).toBeLessThan(d.requiredCount);
        expect(d.covered).toBeGreaterThanOrEqual(d.requiredCount);
        expect(d.errorCounts.flatMap(c => Array(c.count).fill(c.error))).toEqual(sorted);
        expect(d.estimateCounts.flatMap(c => Array(c.count).fill(c.estimate))).toEqual([...values].sort((a, b) => a - b));
        expect(d.interval).toEqual([
            Math.max(lo * n, d.surveyEstimate - d.radius),
            Math.min(hi * n, d.surveyEstimate + d.radius)
        ]);
        setSeed(i);
        expect(generator.generate({statistic}).data).toEqual(d);
    }
});
it('rejects invalid statistics', () => {
    for (const cfg of [{}, {statistic: 'median'}]) expect(() => generator.generate(cfg as never)).toThrow();
});
