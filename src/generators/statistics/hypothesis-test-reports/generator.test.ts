import {describe, expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {affineScalar} from '../../../types/problem-guards/algebra-affine.ts';
import {buildHypothesisTestReport, isHypothesisTestReport} from '../../../types/problem-guards/hypothesis-test-report.ts';
import {compareSignedRationals} from '../../../types/problem-guards/signed-rational.ts';
import type {SignedRational} from '../../../types/problems.ts';
import {HypothesisTestReportsGenerator} from './generator.ts';

const q = (n: number, d: number) => affineScalar(BigInt(n), BigInt(d));

/** Enumerate equally likely integer-coded trial sequences independently of the binomial formula. */
function enumerateTail(trials: number, rate: SignedRational, atLeast: number): SignedRational {
    const {numerator, denominator} = rate;
    const total = denominator ** trials;
    let favorable = 0;
    for (let sequence = 0; sequence < total; sequence++) {
        let remaining = sequence;
        let successes = 0;
        for (let i = 0; i < trials; i++) {
            if (remaining % denominator < numerator) successes++;
            remaining = Math.floor(remaining / denominator);
        }
        if (successes >= atLeast) favorable++;
    }
    return q(favorable, total);
}

const generator = new HypothesisTestReportsGenerator();
describe('exact one-sided binomial reports', () => {
    it('agrees with enumerated null tails and conditional alternate outcomes at every sampled design', () => {
        const decisions = new Set<boolean>();
        const designKeys = new Set<string>();
        for (let seed = 0; seed < 80; seed++) {
            setSeed(seed);
            const {data} = generator.generate({focus: seed % 2 ? 'errors' : 'decision'});
            expect(isHypothesisTestReport(data)).toBe(true);
            const {nullRate, alternativeRate, level, observed, trials, rejectionAt, pValue, typeOne, typeTwo, power} = data;
            const key = JSON.stringify([trials, nullRate, alternativeRate, level, observed]);
            if (designKeys.has(key)) continue;
            designKeys.add(key);
            expect(pValue).toEqual(enumerateTail(trials, nullRate, observed));
            expect(typeOne).toEqual(enumerateTail(trials, nullRate, rejectionAt));
            expect(compareSignedRationals(typeOne, level)).toBeLessThanOrEqual(0);
            expect(compareSignedRationals(enumerateTail(trials, nullRate, rejectionAt - 1), level)).toBe(1);
            expect(power).toEqual(enumerateTail(trials, alternativeRate, rejectionAt));
            expect(typeTwo).toEqual(q(power.denominator - power.numerator, power.denominator));
            const rejection = compareSignedRationals(pValue, level) <= 0;
            expect(rejection).toBe(observed >= rejectionAt);
            decisions.add(rejection);
        }
        expect(decisions.size).toBe(2);
        expect(designKeys.size).toBeGreaterThan(12);
    });

    it('includes equality to the level and rejects contradictory or unattainable evidence', () => {
        const {pValue, power, typeTwo, rejectionAt, ...rest} = buildHypothesisTestReport({
            context: 'spinner', trials: 4, observed: 4, nullRate: q(1, 2), alternativeRate: q(3, 4), level: q(1, 16)
        });
        expect(pValue).toEqual(q(1, 16));
        expect(rejectionAt).toBe(4);
        expect(power).toEqual(q(81, 256));
        expect(typeTwo).toEqual(q(175, 256));
        const full = {...rest, pValue, power, typeTwo, rejectionAt};
        expect(isHypothesisTestReport(full)).toBe(true);
        expect(isHypothesisTestReport({...full, pValue: q(1, 32)})).toBe(false);
        expect(isHypothesisTestReport({...full, power: pValue})).toBe(false);
        expect(isHypothesisTestReport({...full, rejectionAt: 3})).toBe(false);
        expect(isHypothesisTestReport({...full, level: q(1, 100)})).toBe(false);
        expect(isHypothesisTestReport({...full, alternativeRate: full.nullRate})).toBe(false);
        expect(() => generator.generate({} as never)).toThrow();
        expect(() => generator.generate({focus: 'combined'} as never)).toThrow(/Choose decision interpretation/);
    });
});
