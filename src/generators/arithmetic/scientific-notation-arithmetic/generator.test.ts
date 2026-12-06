import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {ScientificNotationArithmeticGenerator} from './generator.ts';

it('draws exact base-ten witnesses across the supported choices', () => {
    const generator = new ScientificNotationArithmeticGenerator();
    for (const operation of ['+', '−', '×', '÷'] as const) {
        const signs = new Set<number>();
        const quotients = new Set<number>();
        const subtractionScales = new Set<number>();
        for (let seed = 0; seed < 20; seed++) {
            setSeed(seed);
            const {data: {left, right, result}} = generator.generate({operation});
            const a = Number(left.decimal), b = Number(right.decimal);
            const answers = {'+': a + b, '−': a - b, '×': a * b, '÷': a / b};
            expect(Number(result.decimal) / answers[operation]).toBeCloseTo(1, 10);
            expect(result.coefficient).toBeGreaterThanOrEqual(1);
            expect(result.coefficient).toBeLessThan(10);
            expect(Number(left.decimal)).not.toBe(Math.round(Number(left.decimal)));
            expect(left.exponent).toBeLessThan(0);
            expect(right.exponent).not.toBe(0);
            expect(result.exponent).not.toBe(0);
            signs.add(Math.sign(right.exponent));
            if (operation === '÷') quotients.add(left.coefficient / right.coefficient);
            if (operation === '−') subtractionScales.add(result.exponent - left.exponent);
        }
        if (operation !== '−') expect(signs).toEqual(new Set([-1, 1]));
        if (operation === '÷') expect(quotients.size).toBeGreaterThan(3);
        if (operation === '−') expect(subtractionScales).toEqual(new Set([-1, 0]));
    }
});

it('rejects unsupported arithmetic operations', () => {
    expect(() => new ScientificNotationArithmeticGenerator().generate({operation: 'invalid'} as never)).toThrow();
});
