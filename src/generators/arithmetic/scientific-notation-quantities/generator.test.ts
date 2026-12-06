import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {ScientificNotationQuantitiesGenerator} from './generator.ts';

it('draws exact base-ten witnesses across the supported choices', () => {
    const generator = new ScientificNotationQuantitiesGenerator();
    for (const profile of ['large', 'small', 'factor-large', 'factor-small', 'calculator-positive', 'calculator-negative'] as const) {
        for (let seed = 0; seed < 20; seed++) {
            setSeed(seed);
            const {data} = generator.generate({profile});
            if (data.kind === 'scientific-magnitude') {
                const scale = 10 ** data.estimate.exponent;
                expect(Math.round(Number(data.raw) / scale)).toBe(data.estimate.coefficient);
                expect(Math.sign(data.estimate.exponent)).toBe(profile === 'large' ? 1 : -1);
            }
            if (data.kind === 'scientific-factor') {
                expect(Number(data.left.decimal) / Number(data.right.decimal)).toBeCloseTo(Number(data.factor.decimal));
                expect(Math.sign(data.left.exponent)).toBe(profile === 'factor-large' ? 1 : -1);
                expect(Number.isInteger(data.left.coefficient / data.right.coefficient)).toBe(false);
            }
            if (data.kind === 'scientific-calculator') {
                expect(Number(data.value.decimal) / 10 ** data.value.exponent).toBeCloseTo(data.value.coefficient, 12);
                expect(Math.sign(data.value.exponent)).toBe(profile === 'calculator-positive' ? 1 : -1);
            }
        }
    }
});

it('rejects unknown profiles', () => {
    expect(() => new ScientificNotationQuantitiesGenerator().generate({profile: 'invalid'} as never)).toThrow();
});
