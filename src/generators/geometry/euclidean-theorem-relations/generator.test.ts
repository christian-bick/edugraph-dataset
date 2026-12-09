import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import type {PlaneCoordinatePair as Point} from '../../../types/geometry-problems.ts';
import {euclideanTheoremRelations, isEuclideanTheoremRelations} from '../../../types/problem-guards/euclidean-theorem-relations.ts';
import {EuclideanTheoremRelationsGenerator} from './generator.ts';

const generator = new EuclideanTheoremRelationsGenerator();
const vector = (a: Point, b: Point) => [b[0] - a[0], b[1] - a[1]] as const;
const dot = (a: Point, b: Point) => a[0] * b[0] + a[1] * b[1];
const length = (a: Point, b: Point) => dot(vector(a, b), vector(a, b));
const angle = (a: Point, v: Point, b: Point) => {
    const u = vector(v, a), w = vector(v, b);
    return Math.atan2(Math.abs(u[0] * w[1] - u[1] * w[0]), dot(u, w));
};
it.each(['vertical-angles', 'bisector-locus', 'isosceles-base-angles', 'triangle-midsegment', 'median-concurrency', 'opposite-sides',
    'opposite-angles', 'diagonal-bisection', 'rectangle-diagonals'] as const)(
    'illustrates each claim and preserves its general proof obligation for %s', theorem => {
        const rectangles = new Set<boolean>();
        for (let seed = 0; seed < 70; seed++) {
            setSeed(seed);
            const {data} = generator.generate({theorem});
            setSeed(seed);
            expect(generator.generate({theorem}).data).toEqual(data);
            expect(isEuclideanTheoremRelations(data)).toBe(true);
            expect(data.claim).toBe(theorem);
            const {A: a, B: b, C: c, D: d, E: e, F: f, G: g, M: m, O: o, P: p} = data.points as Record<string, Point>;
            if (theorem === 'vertical-angles') {
                expect(angle(a!, o!, c!)).toBeCloseTo(angle(b!, o!, d!), 12);
                expect(angle(a!, o!, c!) + angle(c!, o!, b!)).toBeCloseTo(Math.PI, 12);
            } else if (theorem === 'bisector-locus') {
                expect(length(p!, a!)).toBe(length(p!, b!));
                expect(length(m!, a!)).toBe(length(m!, b!));
                expect(data.derivations.map(x => x.assumptions)).toEqual([
                    ['point-is-midpoint'], ['point-off-midpoint', 'on-bisector'], ['point-off-midpoint', 'equal-distances']
                ]);
            } else if (theorem === 'isosceles-base-angles') expect(angle(a!, b!, c!)).toBeCloseTo(angle(b!, c!, a!), 12);
            else if (theorem === 'triangle-midsegment') {
                const bc = vector(b!, c!), de = vector(d!, e!);
                expect([2 * de[0], 2 * de[1]]).toEqual(bc);
            } else if (theorem === 'median-concurrency') {
                for (const [vertex, midpoint] of [[a!, d!], [b!, e!], [c!, f!]] as const) {
                    expect(vector(vertex, g!).map(x => 3 * x)).toEqual(vector(vertex, midpoint).map(x => 2 * x));
                }
            } else {
                expect(length(a!, b!)).toBe(length(c!, d!));
                expect(length(b!, c!)).toBe(length(d!, a!));
                const right = dot(vector(a!, b!), vector(a!, d!)) === 0;
                rectangles.add(right);
                expect(length(a!, c!) === length(b!, d!)).toBe(right);
                if (theorem === 'opposite-angles') {
                    expect(angle(d!, a!, b!)).toBeCloseTo(angle(b!, c!, d!), 12);
                    expect(angle(a!, b!, c!)).toBeCloseTo(angle(c!, d!, a!), 12);
                }
                if (theorem === 'diagonal-bisection') {
                    expect(vector(a!, o!)).toEqual(vector(o!, c!));
                    expect(vector(b!, o!)).toEqual(vector(o!, d!));
                }
                if (theorem === 'rectangle-diagonals') expect(data.derivations.map(x => x.assumptions)).toEqual([['right-angles'], ['equal-diagonals']]);
            }
        }
        if (theorem === 'rectangle-diagonals') expect(rectangles).toEqual(new Set([true, false]));
    }
);
it('rejects invalid incidence, false premises, a missing implication and mislabeled point sets', () => {
    const p = euclideanTheoremRelations('bisector-locus', {A: [-2, 0], B: [2, 0], M: [0, 0], P: [0, 4], Q: [0, -2]});
    for (const bad of [null, {}, {...p, derivations: p.derivations.slice(1)}, {...p, givens: []}, {...p, claim: 'vertical-angles'},
        {...p, points: {...p.points, P: [0, 0]}}, {...p, points: {...p.points, Q: [1, -2]}},
        {...p, points: {AB: [0, 0], M: [1, 0], P: [0, 3], Q: [0, -2]}}]) expect(isEuclideanTheoremRelations(bad)).toBe(false);
    expect(() => euclideanTheoremRelations('triangle-midsegment', p.points)).toThrow();
    expect(() => generator.generate({theorem: 'unsupported'} as never)).toThrow();
    expect(() => generator.generate(null as never)).toThrow();
});
it('rejects a misplaced centroid, side midpoint or diagonal intersection', () => {
    const centroid = generator.generate({theorem: 'median-concurrency'}).data;
    for (const name of ['D', 'E', 'F', 'G']) {
        const [x, y] = centroid.points[name]!;
        expect(isEuclideanTheoremRelations({...centroid, points: {...centroid.points, [name]: [x + 1, y]}})).toBe(false);
    }
    const quad = generator.generate({theorem: 'diagonal-bisection'}).data;
    for (const name of ['D', 'O']) {
        const [x, y] = quad.points[name]!;
        expect(isEuclideanTheoremRelations({...quad, points: {...quad.points, [name]: [x, y + 1]}})).toBe(false);
    }
});
