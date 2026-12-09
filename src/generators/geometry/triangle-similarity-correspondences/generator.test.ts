import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import type {PlaneCoordinatePair as Point} from '../../../types/geometry-problems.ts';
import generator from './generator.ts';

const distance = (a: Point, b: Point) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const cosine = (a: Point, o: Point, b: Point) =>
    ((a[0] - o[0]) * (b[0] - o[0]) + (a[1] - o[1]) * (b[1] - o[1])) / (distance(a, o) * distance(b, o));
it('preserves all angles and scales all sides through the actual two-step map', () => {
    const kinds = new Set(),
        scales = new Set(),
        names = new Set();
    for (let i = 0; i < 100; i++) {
        setSeed(i);
        const {data: d} = generator.generate({});
        kinds.add(d.rigidMotion.kind);
        scales.add(d.scale);
        names.add(d.imageNames.join(''));
        for (let j = 0; j < 3; j++) {
            const next = (j + 1) % 3,
                prev = (j + 2) % 3;
            expect(d.sideLengths[j]).toBe(distance(d.source[j]!, d.source[next]!));
            expect(distance(d.image[j]!, d.image[next]!)).toBeCloseTo(d.sideLengths[j]! * d.scale, 10);
            expect(cosine(d.image[j]!, d.image[next]!, d.image[prev]!)).toBeCloseTo(
                cosine(d.source[j]!, d.source[next]!, d.source[prev]!),
                12
            );
            const [x, y] = d.source[j]!.map(v => d.scale * v) as [number, number],
                m = d.rigidMotion;
            const image =
                m.kind === 'translation'
                    ? [x + m.offset[0], y + m.offset[1]]
                    : m.kind === 'reflection'
                      ? m.axis === 'y'
                          ? [-x, y]
                          : [y, x]
                      : m.quarterTurns === 1
                        ? [-y, x]
                        : [y, -x];
            expect(d.image[j]).toEqual(image);
        }
        setSeed(i);
        expect(generator.generate({}).data).toEqual(d);
    }
    expect([kinds.size, scales.size, names.size]).toEqual([3, 2, 6]);
});
it('rejects a missing configuration', () => expect(() => generator.generate(null as never)).toThrow());
