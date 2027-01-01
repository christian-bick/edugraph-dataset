import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {isDatedObservations} from '../../../types/problem-guards/dated-observations.ts';
import {DatedObservationsGenerator} from './generator.ts';

it('provides varied exact observations and ordered interval endpoints', () => {
    const generator = new DatedObservationsGenerator();
    const changes = new Set<number>();
    const dates = new Set<number>();
    for (let seed = 0; seed < 200; seed++) {
        setSeed(seed);
        const {data} = generator.generate();
        expect(isDatedObservations(data)).toBe(true);
        expect(data.intervalStart).toBeLessThan(data.intervalEnd);
        dates.add(data.firstDay);
        changes.add(Math.sign(data.values[data.intervalEnd] - data.values[data.intervalStart]));
    }
    expect(dates.size).toBeGreaterThan(20);
    expect(changes).toEqual(new Set([-1, 0, 1]));
});
