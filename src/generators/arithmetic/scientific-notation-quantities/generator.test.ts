import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {ScientificNotationQuantitiesGenerator} from './generator.ts';

it('draws exact base-ten witnesses across the supported choices', () => {
    const generator = new ScientificNotationQuantitiesGenerator();
    for (const profile of ['large', 'small', 'factor-large', 'factor-small', 'calculator-positive', 'calculator-negative'] as const) {
        const gaps = new Set<number>();
        const factors = new Set<string>();
        for (let seed = 0; seed < 20; seed++) {
            setSeed(seed);
            const {data} = generator.generate({profile});
            if (data.kind === 'scientific-magnitude') {
                const scale = 10 ** data.estimate.exponent;
                expect(Math.round(Number(data.raw) / scale)).toBe(data.estimate.coefficient);
                expect(Math.sign(data.estimate.exponent)).toBe(profile === 'large' ? 1 : -1);
            }
            if (data.kind === 'scientific-factor') {
                gaps.add(data.left.exponent - data.right.exponent);
                factors.add(data.factor.decimal);
                expect(Number(data.left.decimal) / Number(data.right.decimal)).toBeCloseTo(Number(data.factor.decimal));
                expect(data.factor.decimal).not.toMatch(/^0\d/);
                expect(data.factor.exponent).toBeGreaterThan(0);
                expect(Math.sign(data.left.exponent)).toBe(profile === 'factor-large' ? 1 : -1);
                expect(Math.sign(data.right.exponent)).toBe(Math.sign(data.left.exponent));
                const coefficientRatio = data.left.coefficient / data.right.coefficient;
                expect(Number.isInteger(coefficientRatio)).toBe(false);
                if (coefficientRatio < 1) expect(data.left.exponent - data.right.exponent).toBeGreaterThanOrEqual(2);
                expect(Math.round(Number(data.leftRaw) / 10 ** data.left.exponent)).toBe(data.left.coefficient);
                expect(Math.round(Number(data.rightRaw) / 10 ** data.right.exponent)).toBe(data.right.coefficient);
            }
            if (data.kind === 'scientific-calculator') {
                expect(Number(data.value.decimal) / 10 ** data.value.exponent).toBeCloseTo(data.value.coefficient, 12);
                expect(Math.sign(data.value.exponent)).toBe(profile === 'calculator-positive' ? 1 : -1);
            }
        }
        if (profile.startsWith('factor-')) {
            expect(gaps).toEqual(new Set([1, 2, 3]));
            expect(factors.size).toBeGreaterThan(10);
        }
    }
});

it('rejects unknown profiles', () => {
    expect(() => new ScientificNotationQuantitiesGenerator().generate({profile: 'invalid'} as never)).toThrow();
});

it('preserves the exact value and supplies both communication purposes in the contextual profile', () => {
    const generator = new ScientificNotationQuantitiesGenerator();
    const purposes = new Set<string>();
    for (let seed = 0; seed < 30; seed++) {
        setSeed(seed);
        const {data} = generator.generate({profile: 'context-form'});
        if (data.kind !== 'scientific-calculator' || !data.purpose) throw Error('Expected a contextual scalar.');
        purposes.add(data.purpose);
        expect(data.value.exponent).toBeGreaterThan(0);
        expect(Number(data.value.decimal)).toBeLessThan(10000000);
        expect(Number(data.value.decimal) / 10 ** data.value.exponent).toBeCloseTo(data.value.coefficient, 12);
    }
    expect(purposes).toEqual(new Set(['scale-comparison', 'direct-entry']));
});
