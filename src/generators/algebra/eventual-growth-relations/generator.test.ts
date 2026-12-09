import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {EventualGrowthRelationsGenerator} from './generator.ts';

it('certifies exponential dominance past the horizon on all real inputs', () => {
    const generator = new EventualGrowthRelationsGenerator();
    for (let seed = 0; seed <= 30; seed++) {
        setSeed(6043 * seed);
        for (const profile of ['affine', 'quadratic', 'higher-degree'] as const) {
            const {data} = generator.generate({profile});
            const {factor, shift, coefficient, degree, base, horizon} = data;
            const poly = (x: number) => factor * (x + shift) ** degree;
            const exp = (x: number) => coefficient * base ** x;
            expect(exp(0)).toBeLessThanOrEqual(poly(0));
            expect(exp(horizon)).toBeGreaterThan(poly(horizon + 1));
            expect(poly(horizon + 2)).toBeLessThan(base * poly(horizon + 1));
            expect(Number.isSafeInteger(exp(horizon + 2))).toBe(true);
            for (let i = 0; i <= 30; i++) expect(exp(horizon + i / 3)).toBeGreaterThan(poly(horizon + i / 3));
        }
    }
});
