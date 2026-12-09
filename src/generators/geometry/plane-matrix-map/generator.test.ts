import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import type {PlaneCoordinatePair} from '../../../types/geometry-problems.ts';
import generator from './generator.ts';

function polygonArea(points: readonly PlaneCoordinatePair[]): number {
    return Math.abs(points.reduce((sum, [x, y], i) => {
        const [u, v] = points[(i + 1) % points.length]!;
        return sum + x * v - y * u;
    }, 0)) / 2;
}

it.each(['map', 'area'] as const)('checks mapped vertices and determinant area factors for %s', profile => {
    const signs = new Set<number>();
    let coincidentImage = false;
    for (let seed = 1; seed <= 80; seed++) {
        setSeed(seed * 7129);
        const {data} = generator.generate({profile});
        signs.add(Math.sign(data.determinant));
        expect(data.originalArea).toBe(polygonArea(data.original));
        expect(data.imageArea).toBe(polygonArea(data.image));
        expect(data.imageArea).toBe(Math.abs(data.determinant) * data.originalArea);
        if (new Set(data.image.map(point => point.join(','))).size < data.image.length) coincidentImage = true;
    }
    expect(signs).toEqual(new Set([-1, 0, 1]));
    expect(coincidentImage).toBe(true);
});
