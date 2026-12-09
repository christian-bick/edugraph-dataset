import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {isPolynomialDivision} from '../../../types/problem-guards/polynomial-division.ts';
import {PolynomialDivisionRelationsGenerator, divideWithIntegerTerms} from './generator.ts';

const generator = new PolynomialDivisionRelationsGenerator();
const relations = ['linear-identity', 'linear-evaluation', 'linear-divisibility', 'rational-decomposition'] as const;

it.each(relations)('generates consistent exact general and linear division witnesses for %s', relation => {
    const cases = new Set<string>();
    for (let seed = 0; seed < 180; seed++) {
        setSeed(seed);
        const {data} = generator.generate({relation});
        expect(isPolynomialDivision(data)).toBe(true);
        const {input, valueAtInput} = data.linear;
        const evaluated = data.dividend.reduceRight((sum, coefficient) => sum * input + coefficient, 0);
        expect(valueAtInput).toBe(evaluated);
        expect(data.steps.length).toBeGreaterThan(1);
        cases.add(Math.sign(input) < 0 ? 'negative-input' : 'positive-input');
        cases.add(valueAtInput === 0 ? 'factor' : 'nonfactor');
        if (data.divisor.length === 2) cases.add('linear');
        if (data.divisor.length === 3 && data.roots.length === 1) cases.add('repeated-root');
        if (data.divisor.length === 3 && data.roots.length === 2) cases.add('distinct-roots');
        if (data.divisor[data.divisor.length - 1] !== 1) cases.add('nonmonic');
        if (data.remainder.length === 2 && valueAtInput === 0) cases.add('partially-cancelled');
        if (data.remainder.length === 1 && data.remainder[0] === 0) cases.add('exact');
        setSeed(seed);
        expect(generator.generate({relation}).data).toEqual(data);
    }
    for (const key of ['negative-input', 'positive-input', 'factor', 'nonfactor', 'linear', 'exact']) expect(cases.has(key)).toBe(true);
    if (relation === 'rational-decomposition') {
        for (const key of ['repeated-root', 'distinct-roots', 'nonmonic', 'partially-cancelled']) expect(cases.has(key)).toBe(true);
    }
});

it('checks its constructive integer-division domain', () => {
    expect(() => divideWithIntegerTerms([0, 1], [1])).toThrow('nonconstant');
    expect(() => divideWithIntegerTerms([1, 1], [1, 2])).toThrow('integer quotient');
    expect(() => divideWithIntegerTerms([1], [1, 1])).toThrow('admit a quotient');
});

it.each([null, {}, {relation: ''}, {relation: 'unsupported'}])('rejects missing and invalid configurations', config => {
    expect(() => generator.generate(config as never)).toThrow('polynomial-division-relations');
});
