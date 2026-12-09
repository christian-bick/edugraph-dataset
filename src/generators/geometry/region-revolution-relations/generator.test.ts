import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {RegionRevolutionRelationsGenerator} from './generator.ts';

it('samples all four regions with a genuine offset for the hollow solid', () => {
    const generator = new RegionRevolutionRelationsGenerator();
    const regions = new Set<string>();
    for (let seed = 0; seed <= 50; seed++) {
        setSeed(8419 * seed);
        const {data} = generator.generate();
        regions.add(data.profile);
        expect(data.radius).toBeGreaterThan(0);
        expect(data.height).toBeGreaterThan(0);
        if (data.profile === 'rectangle-offset') expect(data.gap).toBeGreaterThan(0);
        else expect(data.gap).toBe(0);
        if (data.profile === 'semicircle') expect(data.height).toBe(2 * data.radius);
    }
    expect(regions).toEqual(new Set(['rectangle-edge', 'rectangle-offset', 'right-triangle', 'semicircle']));
});
