import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {isCircleTheorem} from '../../../types/circle-theorem-problems.ts';
import type {PlaneCoordinatePair as Point} from '../../../types/geometry-problems.ts';
import {CircleTheoremRelationsGenerator} from './generator.ts';

const length = (a: Point, b: Point) => Math.hypot(a[0] - b[0], a[1] - b[1]);
function angle(a: Point, o: Point, b: Point) {
    const dot = (a[0]-o[0])*(b[0]-o[0]) + (a[1]-o[1])*(b[1]-o[1]);
    return Math.acos(Math.max(-1, Math.min(1, dot / (length(a,o)*length(b,o))))) * 180/Math.PI;
}
const gen = new CircleTheoremRelationsGenerator();
it.each(['chord-radius','central-inscribed','circumscribed','diameter-angle','radius-tangent','cyclic-quadrilateral'] as const)('certifies the actual geometry and cyclic order for %s', relation => {
    const arcs = new Set<string>();
    for (let seed = 0; seed < 60; seed++) {
        setSeed(seed);
        const {data} = gen.generate({relation});
        expect(isCircleTheorem(data)).toBe(true);
        const {a,b,c,center:o,chordMidpoint:m,tangentIntersection:t} = data;
        expect(length(a,m)).toBeCloseTo(length(m,b), 10);
        expect(angle(a,c,b)).toBeCloseTo(data.inscribedDegrees, 9);
        if (relation === 'diameter-angle') expect(angle(a,c,b)).toBeCloseTo(90, 9);
        else {
            expect(angle(o,m,a)).toBeCloseTo(90, 9);
            expect(angle(o,a,t!)).toBeCloseTo(90, 9);
            expect(angle(o,b,t!)).toBeCloseTo(90, 9);
            expect(angle(a,t!,b) + angle(a,o,b)).toBeCloseTo(180, 9);
        }
        const [A,B,C,D] = data.cyclic.vertices;
        expect(angle(A,B,C) + angle(A,D,C)).toBeCloseTo(180, 9);
        expect(angle(B,A,D) + angle(B,C,D)).toBeCloseTo(180, 9);
        arcs.add(data.arc.kind);
        expect(isCircleTheorem({...data, arc: {...data.arc, degrees: 1000}})).toBe(false);
    }
    if (relation === 'central-inscribed') expect(arcs).toEqual(new Set(['major','minor']));
});
it('rejects empty or unsupported configurations', () => {
    expect(() => gen.generate({} as never)).toThrow();
    expect(() => gen.generate({relation: 'invalid'} as never)).toThrow('relationship');
});
