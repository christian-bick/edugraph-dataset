import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {complexArithmetic, isComplexArithmeticProblem} from '../../../types/problem-guards/complex-numbers.ts';
import generator from './generator.ts';

it.each(['add', 'subtract', 'multiply'] as const)('certifies the operation, regrouping and signed coefficients for %s', operation => {
    for (let seed = 0; seed < 90; seed++) {
        setSeed(seed);
        const {data} = generator.generate({operation});
        expect(isComplexArithmeticProblem(data)).toBe(true);
        expect(data.operation).toBe(operation);
        const {real: a, imaginary: b} = data.left, {real: c, imaginary: d} = data.right;
        expect(a).toBeLessThan(0);
        expect(Math.abs(b)).toBeGreaterThan(1);
        expect(Math.abs(d)).toBeGreaterThan(1);
        expect([...Object.values(data.left), ...Object.values(data.right), ...data.realTerms, ...data.imaginaryTerms,
            ...Object.values(data.result)]).not.toContain(0);
        if (data.operation === 'multiply') {
            expect(data.products).toEqual({ac: a*c, ad: a*d, bc: b*c, bd: b*d});
            expect(data.result).toEqual({real: a*c - b*d, imaginary: a*d + b*c});
        } else {
            const s = data.operation === 'subtract' ? -1 : 1;
            expect(data.additiveRight).toEqual({real: s*c, imaginary: s*d});
            expect(data.result).toEqual({real: a+s*c, imaginary: b+s*d});
        }
        setSeed(seed);
        expect(generator.generate({operation}).data).toEqual(data);
    }
});

it('has admissible nonzero results for all 32 first operands in each arithmetic profile', () => {
    const parts = [-5, -4, -3, -2, 2, 3, 4, 5];
    for (const operation of ['add', 'subtract', 'multiply'] as const) for (const a of [-5, -4, -3, -2]) for (const b of parts) {
        const left = {real: a, imaginary: b};
        const outputs = parts.flatMap(c => parts.map(d => complexArithmetic(operation, left, {real: c, imaginary: d})));
        expect(outputs.some(data => data.result.real !== 0 && data.result.imaginary !== 0)).toBe(true);
    }
    expect(() => generator.generate({})).toThrow();
    expect(() => generator.generate({operation: 'divide'} as never)).toThrow();
});
