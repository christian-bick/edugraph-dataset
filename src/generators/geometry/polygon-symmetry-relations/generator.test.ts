import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import type {PlaneCoordinatePair as Point} from '../../../types/geometry-problems.ts';
import type {AxisAnchor} from '../../../types/plane-classification-problems.ts';
import generator from './generator.ts';

const distance = (a: Point, b: Point) => Math.hypot(a[0] - b[0], a[1] - b[1]);
function anchor(a: AxisAnchor, vertices: readonly Point[]): Point {
    const p = vertices[a.index]!,
        q = vertices[(a.index + 1) % vertices.length]!;
    return a.kind === 'vertex' ? p : [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
}
it.each(['rectangle', 'parallelogram', 'trapezoid', 'regular'] as const)(
    'recovers all and only the rigid self-maps of each %s',
    polygon => {
        const axisCounts = new Set();
        const sizes = new Set();
        for (let seed = 0; seed < 56; seed++) {
            setSeed(seed);
            const {data} = generator.generate({polygon}),
                v = data.vertices,
                n = v.length;
            // The symmetries of a convex polygon preserve or reverse its cyclic boundary order.
            // Test both orders from each starting vertex against every pairwise distance.
            const cyclic: number[] = [],
                reversed: number[] = [];
            for (let offset = 0; offset < n; offset++)
                for (const direction of [1, -1]) {
                    const at = (index: number) => v[(offset + direction * index + n) % n]!;
                    if (v.every((p, i) => v.every((q, j) => Math.abs(distance(p, q) - distance(at(i), at(j))) < 1e-8)))
                        (direction === 1 ? cyclic : reversed).push(offset);
                }
            expect(data.rotations).toHaveLength(cyclic.length);
            expect(data.axes).toHaveLength(reversed.length);
            const reflectedOffsets = data.axes.map(([a, b]) => {
                const p = anchor(a, v),
                    q = anchor(b, v),
                    dx = q[0] - p[0],
                    dy = q[1] - p[1],
                    norm = dx * dx + dy * dy;
                const image = v.map(([x, y]) => {
                    const t = ((x - p[0]) * dx + (y - p[1]) * dy) / norm;
                    return v.findIndex(s => distance(s, [2 * (p[0] + t * dx) - x, 2 * (p[1] + t * dy) - y]) < 1e-8);
                });
                expect(image).toEqual(v.map((_, i) => (image[0]! - i + n) % n));
                return image[0]!;
            });
            expect(reflectedOffsets.sort((a, b) => a - b)).toEqual(reversed);
            for (const angle of data.rotations.filter(a => a !== 0)) {
                const [cx, cy] = data.center!,
                    theta = (angle * Math.PI) / 180;
                for (const [x, y] of v) {
                    const rotated: Point = [
                        cx + (x - cx) * Math.cos(theta) - (y - cy) * Math.sin(theta),
                        cy + (x - cx) * Math.sin(theta) + (y - cy) * Math.cos(theta)
                    ];
                    expect(v.some(p => distance(p, rotated) < 1e-8)).toBe(true);
                }
            }
            axisCounts.add(data.axes.length);
            sizes.add(n);
            setSeed(seed);
            expect(generator.generate({polygon}).data).toEqual(data);
        }
        if (polygon === 'trapezoid') expect(axisCounts).toEqual(new Set([0, 1]));
        if (polygon === 'regular') expect(sizes).toEqual(new Set([3, 4, 5, 6, 8]));
    }
);
it('rejects unsupported and missing polygons', () => {
    for (const cfg of [{}, {polygon: 'oval'}]) expect(() => generator.generate(cfg as never)).toThrow();
});
