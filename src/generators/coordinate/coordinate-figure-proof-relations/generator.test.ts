import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import generator from './generator.ts';

it.each(['circle', 'rectangle', 'parallelogram'] as const)('certifies the coordinate conclusion for %s', figure => {
    const cases = new Set<boolean>();
    for (let seed = 0; seed < 70; seed++) {
        setSeed(seed);
        const {data} = generator.generate({figure});
        setSeed(seed);
        expect(generator.generate({figure}).data).toEqual(data);
        if (data.kind === 'circle') {
            const delta = [data.point[0] - data.center[0], data.point[1] - data.center[1]];
            expect(data.displacement).toEqual(delta);
            expect(data.distanceSquared).toBe(delta[0]! ** 2 + delta[1]! ** 2);
            expect(data.onCircle).toBe(data.distanceSquared === data.radius ** 2);
            cases.add(data.onCircle);
        } else if (data.kind === 'rectangle') {
            const [a, b, c, d] = data.vertices;
            const ab = [b[0] - a[0], b[1] - a[1]],
                ad = [d[0] - a[0], d[1] - a[1]];
            expect(c).toEqual([a[0] + ab[0]! + ad[0]!, a[1] + ab[1]! + ad[1]!]);
            expect(ab[0]! * ad[1]! - ab[1]! * ad[0]!).not.toBe(0);
            expect(data.diagonalSquares).toEqual([
                (c[0] - a[0]) ** 2 + (c[1] - a[1]) ** 2,
                (d[0] - b[0]) ** 2 + (d[1] - b[1]) ** 2
            ]);
            expect(data.isRectangle).toBe(ab[0]! * ad[0]! + ab[1]! * ad[1]! === 0);
            cases.add(data.isRectangle);
        } else {
            expect(new Set(data.sideSymbols).size).toBe(4);
            expect(data.doubleMidpointOrigin).toEqual(data.origin.map(x => 2 * x));
        }
    }
    if (figure !== 'parallelogram') expect(cases.size).toBe(2);
});
it('rejects unknown and incomplete figure selections', () => {
    for (const config of [{}, {figure: 'point'}]) expect(() => generator.generate(config as never)).toThrow();
});
