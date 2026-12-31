import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {isNumberSystemBoundaryProblem} from '../../../types/problem-guards/number-system-boundary.ts';
import generator from './generator.ts';

it.each(['subtraction', 'division'] as const)('supplies varied intervals and exact %s witnesses', operation => {
    const ranges = new Set<string>();
    for (let seed = 0; seed < 144; seed++) {
        setSeed(seed);
        const {data} = generator.generate({operation});
        setSeed(seed);
        expect(generator.generate({operation}).data).toEqual(data);
        expect(isNumberSystemBoundaryProblem(data)).toBe(true);
        expect(data.operation).toBe(operation);
        const [minimum, maximum] = data.operandRange;
        expect(minimum).toBeGreaterThanOrEqual(1);
        expect(maximum).toBeLessThanOrEqual(31);
        ranges.add(`${minimum}/${maximum}`);
        if (data.operation === 'subtraction') {
            expect(data.difference).toBe(data.minuend - data.subtrahend);
            expect(data.difference).toBeLessThan(0);
        } else {
            const {dividend, divisor, value} = data.quotient;
            expect(divisor).toBeGreaterThan(dividend);
            expect(dividend % divisor).not.toBe(0);
            expect(dividend * value.denominator).toBe(divisor * value.numerator);
            expect(value.denominator).toBeGreaterThan(value.numerator);
        }
    }
    expect(ranges.size).toBeGreaterThan(70);
});

it('rejects a missing or unsupported witness profile', () => {
    expect(() => generator.generate({})).toThrow('operation');
    expect(() => generator.generate({operation: 'multiplication' as 'division'})).toThrow('Expected subtraction or division');
});
