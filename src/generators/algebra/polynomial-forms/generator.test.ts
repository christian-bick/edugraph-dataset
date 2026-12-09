import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {isPolynomialFormsProblem} from '../../../types/problem-guards/polynomial-forms.ts';
import generator from './generator.ts';
import type {PolynomialFormsGeneratorConfig} from './spec.ts';

it('produces the same polynomial in factored and expanded form with all distinct real zeros', () => {
    const observed = new Set<string>();
    for (let seed = 0; seed < 180; seed++) {
        setSeed(119 * seed + 41);
        const {data} = generator.generate({source: 'factored'});
        expect(isPolynomialFormsProblem(data)).toBe(true);
        expect(data.sourceForm).toBe('factored');
        expect(data.coefficients.length - 1).toBeGreaterThan(2);
        const zeros: number[] = [];
        for (let x = -6; x <= 6; x++) {
            const expanded = data.coefficients.reduceRight((sum, coefficient) => sum * x + coefficient, 0);
            const factored = data.factors.reduce((product, factor) => {
                const value = factor.kind === 'linear' ? x - factor.root : x * x + factor.linear * x + factor.constant;
                if (factor.kind === 'positive-quadratic') {
                    expect(value).toBeGreaterThan(0);
                    expect(factor.discriminant).toBe(factor.linear ** 2 - 4 * factor.constant);
                }
                return product * value ** factor.multiplicity;
            }, data.leadingCoefficient);
            expect(expanded - factored).toBe(0);
            if (expanded === 0) zeros.push(x);
        }
        expect(data.realZeros).toEqual(zeros);
        if (zeros.includes(0)) observed.add('zero root');
        if (!zeros.length) observed.add('no real zeros');
        for (const factor of data.factors) observed.add(factor.kind === 'linear'
            ? 'linear-' + factor.multiplicity : factor.kind);
        observed.add(data.leadingCoefficient < 0 ? 'negative leading' : 'positive leading');
    }
    expect(observed).toEqual(new Set(['zero root', 'no real zeros', 'linear-1', 'linear-2', 'linear-3',
        'positive-quadratic', 'negative leading', 'positive leading']));
});

it('replays the mathematical instance and rejects unsupported source profiles', () => {
    setSeed(93);
    const first = generator.generate({source: 'factored'});
    setSeed(93);
    expect(generator.generate({source: 'factored'})).toEqual(first);
    expect(() => generator.generate({})).toThrow('source');
    expect(() => generator.generate({source: 'expanded'} as unknown as PolynomialFormsGeneratorConfig)).toThrow('supported');
});

it.each(['structural-product', 'difference-of-squares', 'binomial-square', 'identity', 'specialized-identity'] as const)(
    'preserves the factor certificate, structural witness and integer consequence for %s', source => {
        const kinds = new Set<string>();
        const consequences = new Set<string>();
        const values = (poly: readonly number[], n: number) => poly.reduceRight((sum, c) => sum * n + c, 0);
        for (let seed = 0; seed < 100; seed++) {
            setSeed(seed * 917 + 405);
            const {data} = generator.generate({source});
            expect(isPolynomialFormsProblem(data)).toBe(true);
            const {identity, structuralRewrite: pattern, integerConsequence: {kind, specialization}} = data;
            kinds.add(pattern.kind);
            consequences.add(kind);
            for (const n of [-3, 0, 2]) {
                const p = values(data.coefficients, n);
                const left = values(identity.left, n), right = values(identity.right, n);
                expect(p).toBe(left * right || 0);
                expect(identity.partialProducts.reduce((sum, row) => sum + values(row.product, n), 0)).toBe(p);
                if (pattern.kind !== 'product-expansion') {
                    const a = values(pattern.first, n), b = values(pattern.second, n);
                    expect(p).toBe(pattern.kind === 'binomial-square' ? (a + b) ** 2 : a ** 2 - b ** 2);
                }
            }
            expect(specialization !== null).toBe(source === 'specialized-identity');
            if (specialization) {
                const {input, left, right, value} = specialization;
                expect(Math.abs(left)).toBeGreaterThan(1);
                expect(values(identity.left, input)).toBe(left);
                expect(values(identity.right, input)).toBe(right);
                expect(values(data.coefficients, input)).toBe(value);
                expect(value / left).toBe(right);
                if (kind === 'perfect-square') expect(value).toBe(left ** 2);
            }
        }
        if (source === 'identity' || source === 'specialized-identity') {
            expect(kinds).toEqual(new Set(['product-expansion', 'difference-of-squares', 'binomial-square']));
            expect(consequences).toEqual(new Set(['factor-divisibility', 'perfect-square']));
        } else expect(kinds).toEqual(new Set([source === 'structural-product' ? 'product-expansion' : source]));
    }
);
