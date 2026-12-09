import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import type {PlaneCoordinatePair as Pair} from '../../../types/geometry-problems.ts';
import generator from './generator.ts';
const length = (p: Pair, q: Pair) => Math.hypot(p[0] - q[0], p[1] - q[1]);
const angle = (p: Pair, q: Pair, r: Pair) =>
    (Math.acos(((p[0] - q[0]) * (r[0] - q[0]) + (p[1] - q[1]) * (r[1] - q[1])) / (length(p, q) * length(r, q))) * 180) /
    Math.PI;
it.each([
    'sss-congruence',
    'sas-congruence',
    'asa-congruence',
    'aa-similarity',
    'sas-similarity',
    'sss-similarity'
] as const)('certifies the composite figure for %s', criterion => {
    for (let i = 0; i < 32; i++) {
        setSeed(i);
        const {data: d} = generator.generate({criterion});
        const {A, B, C, D, O, X, P} = d.points;
        const apex = P ?? O;
        expect(Boolean(P)).toBe(criterion.startsWith('sss'));
        expect(length(A, B)).toBeCloseTo(d.sideAB, 9);
        expect(length(C, D)).toBeCloseTo(d.sideCD, 9);
        for (const [first, second] of [
            [A, C],
            [B, D]
        ] as const)
            expect(length(apex, second) / length(O, first)).toBeCloseTo(d.scale, 9);
        expect(angle(O, A, B)).toBeCloseTo(d.givenAngleA, 9);
        expect(angle(apex, C, D)).toBeCloseTo(d.givenAngleA, 9);
        if (P) {
            const cross = (Q: Pair) => (D[0] - C[0]) * (Q[1] - C[1]) - (D[1] - C[1]) * (Q[0] - C[0]);
            expect(cross(P) * cross(O)).toBeLessThan(0);
        }
        expect(angle(X, C, D)).toBeCloseTo(d.exteriorAngleC, 9);
        expect((B[0] - A[0]) * (D[1] - C[1]) - (B[1] - A[1]) * (D[0] - C[0])).toBeCloseTo(0, 9);
        expect(d.scale === 1).toBe(criterion.endsWith('congruence'));
        setSeed(i);
        expect(generator.generate({criterion}).data).toEqual(d);
    }
});
it('rejects unknown and missing criteria', () => {
    for (const cfg of [{}, {criterion: 'ssa'}]) expect(() => generator.generate(cfg as never)).toThrow();
});
