import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {DecisionPayoffModelGenerator} from './generator.ts';

it('provides positive conditional denominators, overlap, and a net loss for nonwinning sectors', () => {
    const generator = new DecisionPayoffModelGenerator();
    for (let seed = 1; seed <= 30; seed++) {
        setSeed(3823 * seed);
        for (const profile of ['game', 'compare', 'event', 'conditional', 'union', 'expected'] as const) {
            const {data} = generator.generate({profile});
            expect(data.profile).toBe(profile);
            for (const item of data.alternatives) {
                expect(item.both + item.onlyA + item.onlyB + item.neither).toBe(data.total);
                expect(item.both + item.onlyB).toBeGreaterThan(0);
                expect(item.neither).toBeGreaterThan(0);
                expect(item.success - item.entry).toBeGreaterThan(0);
                expect(item.failure - item.entry).toBeLessThan(0);
            }
        }
    }
});
