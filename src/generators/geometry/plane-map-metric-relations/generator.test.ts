import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import generator from './generator.ts';

it('supplies a right-angle counterexample and distance witness for three distinct maps', () => {
    const orders = new Set(),
        scales = new Set(),
        factors = new Set();
    for (let seed = 0; seed < 80; seed++) {
        setSeed(seed);
        const {data: d} = generator.generate({}),
            [o, a, b] = d.points;
        const sq = (a[0] - o[0]) ** 2 + (a[1] - o[1]) ** 2;
        expect((a[0] - o[0]) * (b[0] - o[0]) + (a[1] - o[1]) * (b[1] - o[1])).toBe(0);
        expect(new Set(d.trials.map(t => t.map.kind)).size).toBe(3);
        orders.add(d.trials[0]!.map.kind);
        for (const {map, image, dotProduct, squaredLengthOA} of d.trials) {
            for (let i = 0; i < 3; i++) {
                const [x, y] = d.points[i]!;
                expect(image[i]).toEqual(
                    map.kind === 'translation'
                        ? [x + map.offset[0], y + map.offset[1]]
                        : map.kind === 'dilation'
                          ? [map.scale * x, map.scale * y]
                          : [map.factor * x, y]
                );
            }
            const [r, p, q] = image;
            expect(squaredLengthOA).toBe((p[0] - r[0]) ** 2 + (p[1] - r[1]) ** 2);
            expect(dotProduct).toBe((p[0] - r[0]) * (q[0] - r[0]) + (p[1] - r[1]) * (q[1] - r[1]));
            expect(dotProduct === 0).toBe(map.kind !== 'horizontal-stretch');
            expect(squaredLengthOA === sq).toBe(map.kind === 'translation');
            if (map.kind === 'dilation') scales.add(map.scale);
            if (map.kind === 'horizontal-stretch') factors.add(map.factor);
        }
        setSeed(seed);
        expect(generator.generate({}).data).toEqual(d);
    }
    expect([orders.size, scales.size, factors.size]).toEqual([3, 2, 2]);
});
it('rejects a missing configuration', () => expect(() => generator.generate(null as never)).toThrow());
