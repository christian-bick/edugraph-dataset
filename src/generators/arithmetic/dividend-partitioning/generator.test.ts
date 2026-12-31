import {afterEach, describe, expect, it, vi} from 'vitest';
import * as rng from '../../../lib/random.ts';
import {DividendPartitioningGenerator} from './generator.ts';

const generator = new DividendPartitioningGenerator();
const config = {maximum: 1000} as const;

afterEach(() => vi.restoreAllMocks());

describe('DividendPartitioningGenerator', () => {
    it('rejects missing and unsupported ranges before drawing', () => {
        const random = vi.spyOn(rng, 'random');
        expect(() => generator.generate({})).toThrow('Required field "maximum" is missing');
        expect(() => generator.generate({maximum: 100} as never)).toThrow('three-digit dividend range');
        expect(random).not.toHaveBeenCalled();
    });

    it.each([[0, 142, 2, 71], [1 - 2 ** -32, 396, 4, 99]])(
        'preserves exact division at draw boundary %s', (draw, dividend, divisor, quotient) => {
            vi.spyOn(rng, 'random').mockReturnValue(draw);
            const data = generator.generate(config).data;
            expect(data).toMatchObject({dividend, divisor, quotient});
            expect(data.parts[0].quotient % 10).toBe(0);
            expect(data.parts[1].quotient).toBeLessThan(10);
            expect(data.parts.reduce((sum, part) => sum + part.dividend, 0)).toBe(dividend);
            expect(data.parts.reduce((sum, part) => sum + part.quotient, 0)).toBe(quotient);
            expect(data.parts.every(part => part.dividend === divisor * part.quotient)).toBe(true);
        }
    );
});
