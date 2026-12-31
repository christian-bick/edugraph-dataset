import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {measureSolidAssembly, type SolidAssemblyGeometry, type SolidMeasure} from '../../../types/mixed-solid-assembly.ts';
import {MixedSolidAssembliesGenerator} from './generator.ts';

it.each([
    [{shape: 'prism-pyramid', baseHeight: 5, side: 8, topHeight: 3, slant: 5}, {constant: 384, pi: 0}, {constant: 304, pi: 0}],
    [{shape: 'prism-cylinder', baseHeight: 5, side: 6, radius: 2, topHeight: 3}, {constant: 180, pi: 12}, {constant: 192, pi: 12}],
    [{shape: 'cylinder-cone', baseHeight: 5, radius: 4, topHeight: 3, slant: 5}, {constant: 0, pi: 96}, {constant: 0, pi: 76}],
    [{shape: 'cylinder-caps', baseHeight: 5, radius: 3}, {constant: 0, pi: 81}, {constant: 0, pi: 66}]
] satisfies readonly (readonly [SolidAssemblyGeometry, SolidMeasure, SolidMeasure])[])(
    'sums the component volumes and excludes both faces for each %j contact', (geometry, volume, area) => {
        const data = measureSolidAssembly(geometry);
        expect(data.volume.total).toEqual(volume);
        expect(data.surface.exposed).toEqual(area);
    }
);

it.each(['prism-pyramid', 'prism-cylinder', 'cylinder-cone', 'cylinder-caps'] as const)('varies the dimensions of %s without changing its contacts', shape => {
    const generator = new MixedSolidAssembliesGenerator();
    const dimensions = new Set<string>();
    for (let seed = 0; seed < 30; seed++) {
        setSeed(seed);
        const {data} = generator.generate({shape});
        dimensions.add(JSON.stringify(data.geometry));
        expect(data.geometry.shape).toBe(shape);
        expect(data.volume.total.constant + data.volume.total.pi * Math.PI).toBeLessThan(10000);
        expect(data.surface.exposed.constant + data.surface.exposed.pi * Math.PI).toBeGreaterThan(0);
        setSeed(seed);
        expect(generator.generate({shape}).data).toEqual(data);
    }
    expect(dimensions.size).toBeGreaterThan(8);
});

it('rejects a missing assembly profile', () => {
    const generator = new MixedSolidAssembliesGenerator();
    expect(() => generator.generate({})).toThrow('Required field "shape"');
    expect(() => generator.generate({shape: 'frustum'} as never)).toThrow('matching contact faces');
});
