import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {SpatialDensityRelationsGenerator} from './generator.ts';

it('requires a positive density and projects the same ratio to a different extent', () => {
    const generator = new SpatialDensityRelationsGenerator();
    for (let seed = 0; seed <= 25; seed++) {
        setSeed(7411 * seed);
        for (const profile of ['imperial-area', 'metric-area', 'imperial-volume', 'metric-volume'] as const) {
            const {data} = generator.generate({profile});
            expect(data.measuredExtent).toBeGreaterThan(0);
            expect(data.measuredAmount).toBeGreaterThan(0);
            expect(data.requestedExtent).toBeGreaterThan(data.measuredExtent);
            expect(data.measuredAmount * data.requestedExtent).toBe(data.expectedAmount * data.measuredExtent);
            expect(data.measuredAmount * data.density.denominator).toBe(data.measuredExtent * data.density.numerator);
        }
    }
});
