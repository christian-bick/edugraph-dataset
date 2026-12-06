import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {ScientificNotationArithmeticGenerator} from './generator.ts';

it('draws exact base-ten witnesses across the supported choices', () => {
    const generator = new ScientificNotationArithmeticGenerator();
    for (const operation of ['+', '−', '×', '÷'] as const) {
        for (let seed = 0; seed < 20; seed++) {
            setSeed(seed);
            const {data: {left, right, result}} = generator.generate({operation});
            const a = Number(left.decimal), b = Number(right.decimal);
            const answers = {'+': a + b, '−': a - b, '×': a * b, '÷': a / b};
            expect(Number(result.decimal)).toBeCloseTo(answers[operation], 10);
            expect(result.coefficient).toBeGreaterThanOrEqual(1);
            expect(result.coefficient).toBeLessThan(10);
            expect(Number(left.decimal)).not.toBe(Math.round(Number(left.decimal)));
            expect(left.exponent).toBeLessThan(0);
            expect(right.exponent).toBeLessThan(0);
            expect(right.exponent).not.toBe(left.exponent);
            expect(result.exponent).not.toBe(0);
        }
    }
});

it('rejects unsupported arithmetic operations', () => {
    expect(() => new ScientificNotationArithmeticGenerator().generate({operation: 'invalid'} as never)).toThrow();
});
