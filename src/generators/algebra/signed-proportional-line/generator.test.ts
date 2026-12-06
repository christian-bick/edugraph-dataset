import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {isSignedProportionalLineProblem} from '../../../types/problem-guards/grade-08-proportional-line.ts';
import {SignedProportionalLineGenerator} from './generator.ts';

it('draws exact signed and horizontal proportional line segments', () => {
    const generator = new SignedProportionalLineGenerator();
    const signs = new Set<number>();
    for (let seed = 0; seed < 80; seed++) {
        setSeed(seed);
        const {data} = generator.generate({});
        expect(isSignedProportionalLineProblem(data)).toBe(true);
        expect(data.rise * data.slope.denominator).toBe(data.run * data.slope.numerator);
        expect(data.run).toBeGreaterThan(0);
        const {start, end, rise, run} = data.slopeTriangle;
        expect(start.x).toBeGreaterThan(0);
        expect(end.x).toBeGreaterThan(start.x);
        expect(rise * data.slope.denominator).toBe(run * data.slope.numerator);
        expect(isSignedProportionalLineProblem({...data, slopeTriangle: {...data.slopeTriangle, start: data.origin}})).toBe(false);
        signs.add(Math.sign(data.slope.numerator));
    }
    expect(signs).toEqual(new Set([-1, 0, 1]));
});

it('rejects a slope that only matches the points after rounding cross-products', () => {
    const problem = {
        kind: 'signed-proportional-line',
        slope: {numerator: 3, denominator: 4},
        origin: {x: 0, y: 0},
        comparison: {x: 8, y: 6},
        run: 8,
        rise: 6,
        extent: 9,
        slopeTriangle: {start: {x: 4, y: 3}, corner: {x: 8, y: 3}, end: {x: 8, y: 6}, run: 4, rise: 3}
    };
    expect(isSignedProportionalLineProblem(problem)).toBe(true);
    expect(isSignedProportionalLineProblem({...problem,
        slope: {numerator: 6_755_399_441_055_743, denominator: 9_007_199_254_740_991}
    })).toBe(false);
});
