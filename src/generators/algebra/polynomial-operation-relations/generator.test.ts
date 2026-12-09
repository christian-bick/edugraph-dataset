import {describe, expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {combinePolynomials, isPolynomialOperation} from '../../../types/problem-guards/polynomial-operation.ts';
import {PolynomialOperationRelationsGenerator} from './generator.ts';

const generator = new PolynomialOperationRelationsGenerator();
const evaluate = (coefficients: readonly number[], x: number) => coefficients.reduceRight((sum, a) => sum * x + a, 0);

describe('finite polynomial operations', () => {
    it.each(['sum', 'difference', 'product', 'closure'] as const)('builds exact, reproducible %s data', relation => {
        const operations = new Set<string>();
        const symbols = new Set<string>();
        const resultDegrees = new Set<number>();
        for (let seed = 0; seed < 80; seed++) {
            setSeed(seed);
            const {data} = generator.generate({relation});
            expect(isPolynomialOperation(data)).toBe(true);
            expect(data.left.length).toBeGreaterThan(1);
            expect(data.right.length).toBeGreaterThan(1);
            for (const x of [-3, -1, 0, 1, 2, 4]) {
                const left = evaluate(data.left, x), right = evaluate(data.right, x);
                const expected = data.operation === 'sum' ? left + right : data.operation === 'difference' ? left - right : left * right;
                expect(evaluate(data.result, x)).toBe(expected === 0 ? 0 : expected);
            }
            if (data.operation !== 'product') expect(data.left[1]).toBe(0);
            const [a, b] = data.integerExamples;
            expect(data.integerResults).toEqual({sum: a + b, difference: a - b, product: a * b});
            operations.add(data.operation);
            symbols.add(data.symbol);
            resultDegrees.add(data.result.length - 1);
            setSeed(seed);
            expect(generator.generate({relation}).data).toEqual(data);
        }
        expect(operations).toEqual(new Set(relation === 'closure' ? ['sum', 'difference', 'product'] : [relation]));
        expect(resultDegrees.size).toBeGreaterThan(1);
        expect(symbols.size).toBe(3);
    });

    it('combines missing coefficients, cancels entire operands and convolves nonconstant factors', () => {
        expect(combinePolynomials([3, 0, 2], [-3, 1, -2], 'sum')).toEqual([0, 1]);
        expect(combinePolynomials([-3, 1], [-3, 1], 'difference')).toEqual([0]);
        expect(combinePolynomials([2, -1], [3, 4], 'product')).toEqual([6, 5, -4]);
        expect(combinePolynomials([0], [3, 4], 'product')).toEqual([0]);
    });

    it('requires a supported relation', () => {
        expect(() => generator.generate({})).toThrow('relation');
        expect(() => generator.generate({relation: 'quotient'} as never)).toThrow('Unknown polynomial relation');
    });
});
