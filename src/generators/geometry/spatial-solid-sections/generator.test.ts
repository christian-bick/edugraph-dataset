import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import type {SectionVector3 as Point, SpatialSectionSolid} from '../../../types/spatial-section-problems.ts';
import generator from './generator.ts';

const subtract = (a: Point, b: Point): Point => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a: Point, b: Point) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: Point, b: Point): Point => [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0]
];
function onSurface([x, y, z]: Point, s: SpatialSectionSolid) {
    const eps = 1e-8;
    if (s.kind === 'sphere') return Math.abs(Math.hypot(x, y, z) - s.radius) < eps;
    if (z < -eps || z > s.height + eps) return false;
    if ('radius' in s) {
        const radius = s.radius * (s.kind === 'cone' ? 1 - z / s.height : 1);
        const radial = Math.hypot(x, y);
        return (
            radial <= radius + eps && (Math.abs(z) < eps || Math.abs(z - s.height) < eps || Math.abs(radial - radius) < eps)
        );
    }
    const r = s.base[1][0] * (s.kind === 'triangular-pyramid' ? 1 - z / s.height : 1);
    const gaps = [y + r, r - y - 2 * x, r - y + 2 * x];
    return (
        gaps.every(g => g >= -eps) &&
        (gaps.some(g => Math.abs(g) < eps) || Math.abs(z) < eps || Math.abs(z - s.height) < eps)
    );
}
it.each(['triangular-prism', 'triangular-pyramid', 'cone', 'cylinder', 'sphere'] as const)(
    'certifies the actual intersections with %s',
    solid => {
        const orientations = new Set(),
            shapes = new Set();
        for (let i = 0; i < 80; i++) {
            setSeed(i);
            const {data: d} = generator.generate({solid}),
                {origin, u, v} = d.plane,
                n = cross(u, v),
                s = d.section;
            expect(dot(u, u)).toBeCloseTo(1, 12);
            expect(dot(v, v)).toBeCloseTo(1, 12);
            expect(dot(u, v)).toBeCloseTo(0, 12);
            const points =
                'vertices' in s
                    ? s.vertices
                    : Array.from({length: 36}, (_, j): Point => {
                          const a = s.semiU * Math.cos((j * Math.PI) / 18),
                              b = s.semiV * Math.sin((j * Math.PI) / 18);
                          return [
                              origin[0] + a * u[0] + b * v[0],
                              origin[1] + a * u[1] + b * v[1],
                              origin[2] + a * u[2] + b * v[2]
                          ];
                      });
            for (const p of points) {
                expect(dot(n, subtract(p, origin))).toBeCloseTo(0, 10);
                expect(onSurface(p, d.solid)).toBe(true);
            }
            if ('vertices' in s) {
                expect(points.length).toBe(s.shape === 'triangle' ? 3 : 4);
                const edges = points.map((p, j) => subtract(points[(j + 1) % points.length]!, p));
                expect(Math.hypot(...cross(edges[0]!, edges[1]!))).toBeGreaterThan(0.1);
                if (s.shape === 'rectangle')
                    for (let j = 0; j < 4; j++) expect(dot(edges[j]!, edges[(j + 1) % 4]!)).toBeCloseTo(0, 9);
                // Every boundary edge stays on a single solid face, not just its endpoints.
                for (let j = 0; j < points.length; j++) {
                    const p = points[j]!,
                        q = points[(j + 1) % points.length]!;
                    expect(onSurface([(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2], d.solid)).toBe(true);
                }
            } else {
                expect(s.semiU).toBeGreaterThan(0);
                expect(s.semiV).toBeGreaterThan(0);
                expect(s.semiU === s.semiV).toBe(s.shape === 'circle');
                if (s.shape === 'ellipse' && d.solid.kind === 'cylinder')
                    expect(points.every(p => p[2] > 0 && p[2] < (d.solid as {height: number}).height)).toBe(true);
            }
            orientations.add(d.orientation);
            shapes.add(s.shape);
            setSeed(i);
            expect(generator.generate({solid}).data).toEqual(d);
        }
        expect(orientations.size).toBe(solid === 'cylinder' ? 3 : 2);
        expect(shapes.size).toBe(solid === 'sphere' ? 1 : solid === 'cylinder' ? 3 : 2);
    }
);
it('rejects unknown and missing solids', () => {
    for (const cfg of [{}, {solid: 'cube'}]) expect(() => generator.generate(cfg as never)).toThrow();
});
