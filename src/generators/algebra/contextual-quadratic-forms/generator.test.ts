import {expect, it} from 'vitest';
import {GeneratorValidationError} from '../../../lib/errors.ts';
import {setSeed} from '../../../lib/random.ts';
import {ContextualQuadraticFormsGenerator} from './generator.ts';

it('rejects a missing or unknown quadratic property', () => {
    const generator = new ContextualQuadraticFormsGenerator();
    expect(() => generator.generate({})).toThrow(GeneratorValidationError);
    expect(() => generator.generate({task: 'unknown' as never})).toThrow('property revealed by the form');
});

it('has one physical zero, a maximum in the domain, and two admissible times of the same height', () => {
    const generator = new ContextualQuadraticFormsGenerator();
    for (let seed = 0; seed <= 30; seed++) {
        setSeed(4817 * seed);
        for (const task of ['zeros', 'vertex'] as const) {
            const {data} = generator.generate({task});
            const {a, b, c, square, negativeRoot, landingTime, pairedTimes: [first, second]} = data;
            const evaluate = (x: number) => a * x ** 2 + b * x + c;
            expect(a).toBeLessThan(0);
            expect(negativeRoot).toBeLessThan(0);
            expect(landingTime).toBeGreaterThan(0);
            expect(evaluate(negativeRoot)).toBe(0);
            expect(evaluate(landingTime)).toBe(0);
            const center = square.h.numerator / square.h.denominator;
            expect(center).toBeGreaterThan(0);
            expect(center).toBeLessThan(landingTime);
            expect(first).toBeGreaterThanOrEqual(0);
            expect(second).toBeLessThan(landingTime);
            expect(evaluate(first)).toBe(evaluate(second));
            expect(evaluate(center)).toBeGreaterThan(evaluate(first));
        }
    }
});
