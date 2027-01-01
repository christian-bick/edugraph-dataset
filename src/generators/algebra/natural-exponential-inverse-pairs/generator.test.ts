import {describe, expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {isNaturalExponentialInverseProblem} from '../../../types/problem-guards/natural-exponential-inverse.ts';
import {NaturalExponentialInversePairsGenerator} from './generator.ts';

const generator = new NaturalExponentialInversePairsGenerator();

describe('two exact natural inverse compositions', () => {
    it('draws real exponents and positive logarithm arguments as canonical exact rationals', () => {
        const signs = new Set<number>();
        const cases = new Set<string>();
        for (let seed = 0; seed < 100; seed++) {
            setSeed(seed);
            const {data} = generator.generate();
            expect(isNaturalExponentialInverseProblem(data)).toBe(true);
            expect(data.exponentialAfterLogarithm.numerator).toBeGreaterThan(0);
            signs.add(Math.sign(data.logarithmAfterExponential.numerator));
            cases.add(JSON.stringify(data));
        }
        expect([...signs].sort()).toEqual([-1, 0, 1]);
        expect(cases.size).toBeGreaterThan(60);
    });

    it('rejects invalid real domains and noncanonical rationals', () => {
        const {data} = generator.generate();
        expect(isNaturalExponentialInverseProblem({...data, exponentialAfterLogarithm: {numerator: 0, denominator: 1}})).toBe(false);
        expect(isNaturalExponentialInverseProblem({...data, exponentialAfterLogarithm: {numerator: -1, denominator: 3}})).toBe(false);
        expect(isNaturalExponentialInverseProblem({...data, logarithmAfterExponential: {numerator: 2, denominator: 4}})).toBe(false);
        expect(isNaturalExponentialInverseProblem({...data, kind: 'arbitrary-base'})).toBe(false);
    });
});
