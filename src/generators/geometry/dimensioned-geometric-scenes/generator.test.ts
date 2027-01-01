import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {DimensionedGeometricScenesGenerator} from './generator.ts';

it.each([2, 3] as const)('supplies varied positive dimensions for a %s-dimensional frame', dimension => {
    const generator = new DimensionedGeometricScenesGenerator();
    const scenes = new Set<string>();
    for (let seed = 0; seed < 40; seed += 1) {
        setSeed(seed);
        const {data} = generator.generate({dimension});
        expect(data.dimension).toBe(dimension);
        expect(Math.min(data.width, data.height)).toBeGreaterThan(0);
        expect(data.depth > 0).toBe(dimension === 3);
        scenes.add(JSON.stringify(data));
    }
    expect(scenes.size).toBeGreaterThan(20);
});
