import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import generator from './generator.ts';

it('uses shape-appropriate summaries and recomputes them after adding one extreme record', () => {
    for (let seed = 1; seed <= 40; seed++) {
        setSeed(2417 * seed);
        for (const statistics of ['mean-sd', 'median-iqr'] as const) {
            const comparison = {profile: 'descriptive-distribution-comparison' as const, statistics};
            const {data} = generator.generate({comparison, extreme: true});
            expect(data.shape).toBe(statistics === 'mean-sd' ? 'roughly symmetric' : 'right-skewed');
            const {group, value, retained} = data.extreme!;
            const original = data.groups[group];
            expect(retained.values).toEqual([...original.values, value]);
            expect(value).toBeGreaterThan(original.values.at(-1)!);
            expect(original.standardDeviation).toBeGreaterThan(0);
            expect(retained.mean).toBeGreaterThan(original.mean);
            expect(retained.standardDeviation).toBeGreaterThan(original.standardDeviation);
            expect(generator.generate({comparison, extreme: false}).data.extreme).toBeNull();
        }
    }
});
