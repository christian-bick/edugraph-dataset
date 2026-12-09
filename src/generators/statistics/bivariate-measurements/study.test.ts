import {describe, expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {linearSummary} from '../../../types/bivariate-model-study.ts';
import {isBivariateModelObservationProblem} from '../../../types/problem-guards/functions-and-bivariate-statistics.ts';
import generator from './generator.ts';

describe('fit and correlation cases', () => {
    it('agrees with the centered sum formula and disallows degenerate vectors', () => {
        expect(linearSummary([{x: 0, y: 1}, {x: 1, y: 0}, {x: 2, y: -1}])).toMatchObject({slope: -1, intercept: 1, r: -1});
        expect(() => linearSummary([{x: 1, y: 2}, {x: 1, y: 4}])).toThrow('positive variance');
        expect(() => linearSummary([{x: 1, y: 4}, {x: 3, y: 4}])).toThrow('positive variance');
    });
    it.each(['compare-families', 'fit-affine', 'fit-exponential', 'predict-exponential', 'correlation'] as const)('generates verifiable measured pairs for %s', profile => {
        const kinds = new Set<string>(), signs = new Set<number>();
        for (let seed = 0; seed < 100; seed++) {
            setSeed(seed);
            const {data} = generator.generate({profile});
            expect(isBivariateModelObservationProblem(data)).toBe(true);
            const s = data.study!, p = data[s.selected];
            kinds.add(s.comparison);
            signs.add(Math.sign(s.linear.r));
            const sum = (fn: (x: number, y: number) => number) => p.reduce((n, row) => n + fn(row.x, row.y), 0);
            const X = sum(x => x), Y = sum((_, y) => y);
            const corr = (p.length * sum((x, y) => x * y) - X * Y)
                / Math.sqrt((p.length * sum(x => x * x) - X * X) * (p.length * sum((_, y) => y * y) - Y * Y));
            expect(s.linear.r).toBeCloseTo(corr, 10);
            if (s.exponential) {
                const [a, b] = data.curvedComparison;
                expect(b!.y / a!.y).toBe(s.exponential.factor);
                expect(a!.y / s.exponential.factor ** a!.x).toBe(s.exponential.initial);
            }
            expect(isBivariateModelObservationProblem({...data, study: {...s, linear: {...s.linear, r: 7}}})).toBe(false);
            expect(isBivariateModelObservationProblem({...data, study: undefined})).toBe(false);
        }
        if (profile === 'compare-families') expect(kinds).toEqual(new Set(['exponential', 'turning']));
        if (profile === 'correlation') expect(signs).toEqual(new Set([-1, 0, 1]));
    });
});
