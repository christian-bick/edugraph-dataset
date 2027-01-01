import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {ReportedRiskGraphicsGenerator} from './generator.ts';

it('provides an event and time horizon for each reference group with a varied count out of 100', () => {
    const generator = new ReportedRiskGraphicsGenerator();
    const sources = new Set<string>(), counts = new Set<number>();
    for (let seed = 0; seed < 80; seed += 1) {
        setSeed(seed);
        const {data} = generator.generate();
        sources.add(data.source);
        counts.add(data.count);
        expect(data.group.length * data.event.length * data.horizon.length).toBeGreaterThan(0);
        expect(data.total).toBe(100);
        expect(data.count).toBeGreaterThan(0);
        expect(data.count).toBeLessThan(data.total);
    }
    expect(sources.size).toBe(4);
    expect(counts.size).toBeGreaterThan(20);
});
