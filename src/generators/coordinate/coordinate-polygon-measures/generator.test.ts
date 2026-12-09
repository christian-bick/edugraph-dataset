import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import type {IntegerPlanePoint} from '../../../types/equations-and-slope.ts';
import {coordinatePolygonMeasures, isCoordinatePolygonMeasures} from '../../../types/problem-guards/coordinate-measures.ts';
import {CoordinatePolygonMeasuresGenerator} from './generator.ts';

const generator = new CoordinatePolygonMeasuresGenerator();
/** Fan triangles around the first vertex provide an area check independent of the stored edge products. */
function twiceArea(vertices: readonly IntegerPlanePoint[]) {
    const p = vertices[0]!;
    return vertices.slice(1, -1).reduce((sum, q, i) => {
        const r = vertices[i + 2]!;
        return sum + (q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x);
    }, 0);
}
it.each(['perimeter', 'triangle-area', 'rectangle-area'] as const)('supplies a simple closed boundary and exact %s', measure => {
    const cases = new Set<string>();
    for (let seed = 0; seed < 75; seed++) {
        setSeed(seed);
        const {data} = generator.generate({measure});
        setSeed(seed);
        expect(generator.generate({measure}).data).toEqual(data);
        expect(isCoordinatePolygonMeasures(data)).toBe(true);
        expect(data.profile).toBe(measure);
        const {vertices} = data, next = (i: number) => vertices[(i + 1) % vertices.length]!;
        if (data.profile === 'perimeter') {
            expect(data.edges).toHaveLength(vertices.length);
            const lengths = vertices.map((p, i) => Math.hypot(next(i).x - p.x, next(i).y - p.y));
            const total = lengths.reduce((a, b) => a + b, 0);
            const exact = data.perimeter.radicals.reduce((a, b) => a + b.count * Math.sqrt(b.radicand), data.perimeter.integerPart);
            expect(exact).toBeCloseTo(total, 12);
            data.edges.forEach((edge, i) => expect(Math.sqrt(edge.squaredLength)).toBeCloseTo(lengths[i]!, 12));
            cases.add(data.perimeter.radicals.length ? 'radical' : 'integer');
        } else {
            expect(data.products).toHaveLength(vertices.length);
            expect(data.signedDoubleArea).toBe(twiceArea(vertices));
            expect(data.area.numerator / data.area.denominator).toBe(Math.abs(twiceArea(vertices)) / 2);
            const [a, b, c, d] = vertices;
            if (data.profile === 'rectangle-area') {
                expect(vertices).toHaveLength(4);
                expect(a!.x + c!.x).toBe(b!.x + d!.x);
                expect(a!.y + c!.y).toBe(b!.y + d!.y);
                expect(Math.hypot(a!.x - c!.x, a!.y - c!.y)).toBeCloseTo(Math.hypot(b!.x - d!.x, b!.y - d!.y), 12);
                cases.add(vertices.every((p, i) => p.x !== next(i).x && p.y !== next(i).y) ? 'rotated' : 'aligned');
            } else {
                expect(vertices).toHaveLength(3);
                cases.add(a!.y === b!.y && (c!.x < Math.min(a!.x, b!.x) || c!.x > Math.max(a!.x, b!.x)) ? 'outside-altitude' : 'other');
            }
        }
    }
    expect(cases).toEqual(new Set(measure === 'perimeter' ? ['radical', 'integer'] : measure === 'triangle-area'
        ? ['outside-altitude', 'other'] : ['rotated', 'aligned']));
});

it('rejects an open or crossing boundary, a false rectangle, wrong measure evidence and unsafe products', () => {
    const a = {x: 0, y: 0}, b = {x: 4, y: 0}, c = {x: 4, y: 2}, d = {x: 0, y: 2};
    const rectangle = coordinatePolygonMeasures('rectangle-area', [a, b, c, d]);
    for (const bad of [null, {}, {...rectangle, vertices: [a, b, a]}, {...rectangle, vertices: [a, c, b, d]},
        {...rectangle, vertices: [a, b, {x: 5, y: 2}, d]}, {...rectangle, vertices: [a, b, c]},
        {...rectangle, profile: 'triangle-area'}, {...rectangle, signedDoubleArea: 42},
        {...rectangle, vertices: [a, b, {x: Number.MAX_SAFE_INTEGER, y: Number.MAX_SAFE_INTEGER}], profile: 'perimeter'}]) {
        expect(isCoordinatePolygonMeasures(bad)).toBe(false);
    }
    expect(() => generator.generate({measure: 'unknown'} as never)).toThrow();
    expect(() => generator.generate(null as never)).toThrow();
});
