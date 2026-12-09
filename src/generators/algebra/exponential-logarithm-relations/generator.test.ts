import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import type {AlgebraicScalar} from '../../../types/problems.ts';
import {isExponentialLogarithm} from '../../../types/problem-guards/exponential-logarithm.ts';
import {ExponentialLogarithmRelationsGenerator} from './generator.ts';

const generator = new ExponentialLogarithmRelationsGenerator();
const val = (s: AlgebraicScalar) => s.numerator/s.denominator;
const profiles = ['equivalence','inverse-equation','model-equation','model-estimate'] as const;
it.each(profiles)('preserves both inverse directions, base restrictions and the complete contextual solution for %s', relation => {
    const cases = new Set<string>();
    for (let seed = 0; seed < 100; seed++) {
        setSeed(seed);
        const {data} = generator.generate({relation});
        expect(isExponentialLogarithm(data)).toBe(true);
        setSeed(seed);
        expect(generator.generate({relation}).data).toEqual(data);
        const {base, exponent, argument, solve, model: m} = data;
        const b = val(base), e = val(exponent), y = val(argument), x = val(solve.solution);
        expect(b).toBeGreaterThan(0); expect(b).not.toBe(1); expect(y).toBeGreaterThan(0);
        expect(b**e).toBeCloseTo(y,10);
        expect(Math.log(y)/Math.log(b)).toBeCloseTo(e,10);
        expect(solve.multiplier*x + solve.addend).toBeCloseTo(solve.unknown === 'exponent' ? e : y,10);
        cases.add(solve.unknown); cases.add(b < 1 ? 'decreasing' : 'increasing');
        cases.add(exponent.denominator === 2 ? 'half' : e === 0 ? 'zero' : 'integer');
        const numericBase = m.base === 'e' ? Math.E : m.base, c = val(m.exponentCoefficient);
        const time = Math.log(m.target/m.initial)/(Math.log(numericBase)*c);
        expect(time).toBeGreaterThan(0);
        expect(m.initial*numericBase**(c*time)).toBeCloseTo(m.target,9);
        expect(Number(m.calculator.display)).toBeCloseTo(time,7);
        expect(m.calculator.rounded).toBe(time.toFixed(m.calculator.decimalPlaces));
        expect(m.calculator.angleMode).toBeNull();
        cases.add(String(m.base)); cases.add(c < 0 ? 'decay' : 'growth'); cases.add(`precision-${m.calculator.decimalPlaces}`);
    }
    for (const value of ['exponent','argument','decreasing','increasing','half','zero','integer','2','10','e','growth','decay']) expect(cases.has(value)).toBe(true);
    if (relation === 'model-estimate') for (const n of [1,2,3]) expect(cases.has(`precision-${n}`)).toBe(true);
});

it.each([{},null,{relation:'unknown'}])('rejects invalid relations', config => {
    expect(() => generator.generate(config as never)).toThrow('exponential-logarithm-relations');
});
