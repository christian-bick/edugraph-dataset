import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {buildLocusIntersectionConstraints, isLocusIntersectionConstraintsProblem} from '../../../types/problem-guards/locus-intersection-constraints.ts';
import {LocusIntersectionConstraintsGenerator} from './generator.ts';

const generator = new LocusIntersectionConstraintsGenerator();

it.each(['line-circle', 'two-circles'] as const)('certifies every position and every exact threshold for %s', arrangement => {
    const cases = new Set<string>();
    for (let seed = 0; seed < 100; seed++) {
        setSeed(seed);
        const {data} = generator.generate({arrangement});
        expect(isLocusIntersectionConstraintsProblem(data)).toBe(true);
        const {distance, tangentRadii} = data;
        expect([...new Set(data.cases.map(item => item.points.length))].sort()).toEqual([0, 1, 2]);
        expect(data.cases.filter(item => item.points.length === 1).map(item => item.radius)).toEqual([...tangentRadii]);
        for (const {radius, points, relation} of data.cases) {
            if (data.arrangement === 'line-circle') {
                expect(points).toHaveLength(radius < distance ? 0 : radius === distance ? 1 : 2);
                for (const point of points) {
                    expect(point.y).toBe(0);
                    expect(Math.hypot(point.x, point.y - distance)).toBeCloseTo(radius, 12);
                }
            } else {
                const [low, high] = tangentRadii;
                expect(points).toHaveLength(radius === low || radius === high ? 1 : radius > low && radius < high! ? 2 : 0);
                for (const point of points) {
                    expect(Math.hypot(point.x, point.y)).toBeCloseTo(data.fixedRadius, 12);
                    expect(Math.hypot(point.x - distance, point.y)).toBeCloseTo(radius, 12);
                }
                cases.add(relation);
            }
        }
    }
    if (arrangement === 'two-circles') expect(cases).toEqual(new Set(['separate', 'contained', 'secant', 'internal-tangent', 'external-tangent']));
});

it('distinguishes the two possible lower-bound tangencies and the upper-bound containment', () => {
    const outside = buildLocusIntersectionConstraints({arrangement: 'two-circles', distance: 6, fixedRadius: 3}, 4);
    const inside = buildLocusIntersectionConstraints({arrangement: 'two-circles', distance: 4, fixedRadius: 7}, 4);
    expect(outside.tangentRadii).toEqual([3, 9]);
    expect(outside.cases[2]!.relation).toBe('external-tangent');
    expect(outside.cases[8]!.relation).toBe('internal-tangent');
    expect(inside.tangentRadii).toEqual([3, 11]);
    expect(inside.cases[2]!.relation).toBe('internal-tangent');
    expect(inside.cases[10]!.relation).toBe('internal-tangent');
});

it('replays its bounded geometry and rejects contradictory or degenerate cases and configurations', () => {
    setSeed(70);
    const first = generator.generate({arrangement: 'two-circles'});
    setSeed(70);
    expect(generator.generate({arrangement: 'two-circles'})).toEqual(first);
    expect(() => generator.generate({} as never)).toThrow('arrangement');
    expect(() => generator.generate({arrangement: 'other'} as never)).toThrow('Choose a line and circle');
    expect(isLocusIntersectionConstraintsProblem({...first.data, distance: 0})).toBe(false);
    expect(isLocusIntersectionConstraintsProblem({...first.data, tangentRadii: [0]})).toBe(false);
    expect(isLocusIntersectionConstraintsProblem({...first.data, cases: []})).toBe(false);
});
