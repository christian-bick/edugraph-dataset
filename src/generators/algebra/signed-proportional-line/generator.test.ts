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
        signs.add(Math.sign(data.slope.numerator));
    }
    expect(signs).toEqual(new Set([-1, 0, 1]));
});
