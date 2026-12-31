import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {exactSolidMeasures, isSolidMeasurementSceneProblem} from '../../../types/problem-guards/solid-measurement-scene.ts';
import type {SolidMeasurementGeometry} from '../../../types/solid-measurement-scene.ts';
import {SolidMeasurementScenesGenerator} from './generator.ts';

const generator = new SolidMeasurementScenesGenerator();
const figures = ['rectangular-prism', 'square-pyramid', 'cylinder', 'cone', 'sphere'] as const;

it.each(figures)('draws exact surface and volume measures for a %s', figure => {
    const drawn = new Set<string>();
    for (let seed = 0; seed < 144; seed++) {
        for (const goal of ['surface', 'interior'] as const) {
            setSeed(seed);
            const {data} = generator.generate({scene: {figure, goal}});
            setSeed(seed);
            expect(generator.generate({scene: {figure, goal}}).data).toEqual(data);
            expect(isSolidMeasurementSceneProblem(data)).toBe(true);
            expect(data.geometry.figure).toBe(figure);
            expect(data.goal).toBe(goal);
            drawn.add(JSON.stringify(data.geometry));
        }
    }
    expect(drawn.size).toBeGreaterThan(15);
});

it.each([
    [{figure: 'rectangular-prism', width: 3, depth: 4, height: 5}, [94, 1], [60, 1]],
    [{figure: 'square-pyramid', side: 6, height: 4, slantHeight: 5}, [96, 1], [48, 1]],
    [{figure: 'cylinder', radius: 3, height: 5}, [48, 1], [45, 1]],
    [{figure: 'cone', radius: 4, height: 3, slantHeight: 5}, [36, 1], [16, 1]],
    [{figure: 'sphere', radius: 2}, [16, 1], [32, 3]]
] as const)('computes both exact coefficients for %s from a known fixture', (geometry: SolidMeasurementGeometry, area, volume) => {
    expect(exactSolidMeasures(geometry)).toEqual({surface: {numerator: area[0], denominator: area[1]},
        interior: {numerator: volume[0], denominator: volume[1]}});
});

it('rejects unknown solids, objects and absent configurations', () => {
    expect(() => generator.generate({})).toThrow('scene');
    expect(() => generator.generate({scene: {figure: 'sphere', goal: 'region' as 'surface'}})).toThrow('target measurement');
    expect(() => generator.generate({scene: {figure: 'circle' as 'sphere', goal: 'surface'}})).toThrow('supported solid');
});
