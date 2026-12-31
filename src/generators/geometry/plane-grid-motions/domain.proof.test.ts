import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import type {PlaneGridMotionPolygon} from '../../../types/geometry-problems.ts';
import {PlaneGridMotionsGenerator} from './generator.ts';

const generator = new PlaneGridMotionsGenerator();
const outlineKey = (polygon: PlaneGridMotionPolygon): string => polygon.map(point => point.join(',')).sort().join(';');
const outlineArea2 = (polygon: PlaneGridMotionPolygon): number => Math.abs(polygon.reduce((sum, [x, y], index) => {
    const [nextX, nextY] = polygon[(index + 1) % polygon.length]!;
    return sum + x * nextY - y * nextX;
}, 0));

it('proves exact motion, integer in-bounds coordinates and distinct equal-area outlines across the domain', () => {
    for (let seed = 0; seed < 500; seed++) {
        setSeed(seed);
        const {data} = generator.generate({motion: 'reflection'});
        const polygons = [data.source, ...Object.values(data.images)];
        expect(new Set(polygons.map(outlineKey)).size).toBe(4);
        expect(new Set(polygons.map(outlineArea2))).toEqual(new Set([outlineArea2(data.source)]));
        expect(polygons.flat(2).every(coordinate => Number.isSafeInteger(coordinate) && coordinate >= 0
            && coordinate <= data.gridSize)).toBe(true);
        data.source.forEach(([x, y], index) => {
            const axis = data.reflection.coordinate;
            const [xs, ys] = data.translation.offset;
            const [cx, cy] = data.rotation.center;
            const [rx, ry] = data.images.rotation[index]!;
            const vector = [x - cx, y - cy] as const;
            const turn = [rx - cx, ry - cy] as const;
            expect(data.images.reflection[index]).toEqual(data.reflection.axis === 'vertical' ? [2 * axis - x, y] : [x, 2 * axis - y]);
            expect(data.images.translation[index]).toEqual([x + xs, y + ys]);
            expect(vector[0] * turn[0] + vector[1] * turn[1]).toBe(0);
            expect(vector[0] ** 2 + vector[1] ** 2).toBe(turn[0] ** 2 + turn[1] ** 2);
            expect(Math.sign(vector[0] * turn[1] - vector[1] * turn[0])).toBe(data.rotation.quarterTurns === 1 ? 1 : -1);
        });
    }
});
