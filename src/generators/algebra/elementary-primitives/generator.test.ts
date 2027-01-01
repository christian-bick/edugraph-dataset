import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {isElementaryPrimitiveProblem, polynomialPrimitiveProblem, reciprocalPrimitiveProblem} from '../../../types/elementary-primitive-problems.ts';
import {ElementaryPrimitivesGenerator} from './generator.ts';

const source = new ElementaryPrimitivesGenerator();

it.each(['family', 'definite', 'reciprocal'] as const)('certifies exact symbolic integration for %s', task => {
    const signs = new Set<number>();
    for (let seed = 0; seed < 80; seed++) {
        setSeed(seed);
        const {data} = source.generate({task});
        expect(isElementaryPrimitiveProblem(data)).toBe(true);
        expect(data.task).toBe(task);
        if (data.task === 'reciprocal') {
            const [a, b] = data.endpoints;
            expect(a).toBeGreaterThan(0);
            expect(b).toBeGreaterThan(0);
            expect(data.ratio.numerator * a).toBe(data.ratio.denominator * b);
            signs.add(Math.sign(b - a));
        } else {
            data.integrand.forEach((value, degree) => {
                const term = data.primitive[degree + 1]!;
                expect(term.numerator * (degree + 1)).toBe(value * term.denominator);
            });
            if (data.task === 'definite') signs.add(Math.sign(data.integral.numerator));
        }
    }
    if (task === 'reciprocal') expect(signs).toEqual(new Set([-1, 1]));
    if (task === 'definite') expect(signs).toEqual(new Set([-1, 0, 1]));
});

it('preserves exact signed endpoint differences and log ratios', () => {
    const data = polynomialPrimitiveProblem('definite', [-1, 0, 2], [2, 0]);
    expect(data).toMatchObject({values: [{numerator: 10, denominator: 3}, {numerator: 0, denominator: 1}],
        integral: {numerator: -10, denominator: 3}});
    expect(isElementaryPrimitiveProblem({...data, integral: {numerator: 10, denominator: 3}})).toBe(false);
    expect(reciprocalPrimitiveProblem([6, 2])).toMatchObject({ratio: {numerator: 1, denominator: 3}});
    expect(() => source.generate({})).toThrow('task');
    expect(() => source.generate({task: 'unsupported' as never})).toThrow('supported primitive task');
});
