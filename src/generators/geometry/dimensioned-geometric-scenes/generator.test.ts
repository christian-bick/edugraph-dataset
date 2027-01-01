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
        const {width: w, depth: d, height: h} = data;
        expect(data.coordinates).toEqual(dimension === 2 ? [[0, 0], [w, 0], [w, h], [0, h]]
            : [[0, 0, 0], [w, 0, 0], [w, d, 0], [0, d, 0], [0, 0, h], [w, 0, h], [w, d, h], [0, d, h]]);
        scenes.add(JSON.stringify(data));
    }
    expect(scenes.size).toBeGreaterThan(20);
});

it('rejects an empty configuration', () => {
    expect(() => new DimensionedGeometricScenesGenerator().generate({})).toThrow('Required field "dimension" is missing.');
});
