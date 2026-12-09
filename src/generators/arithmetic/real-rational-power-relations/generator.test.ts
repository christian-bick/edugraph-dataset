import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import type {RealRationalPowerProblem, SignedRational} from '../../../types/problems.ts';
import generator from './generator.ts';
import {powerProfiles} from './profiles.ts';
import type {RealRationalPowerRelationsGeneratorConfig} from './spec.ts';

function expectReduced({numerator, denominator}: SignedRational) {
    expect(Number.isSafeInteger(numerator)).toBe(true);
    expect(Number.isSafeInteger(denominator)).toBe(true);
    expect(denominator).toBeGreaterThan(0);
    for (let divisor = 2; divisor <= denominator; divisor++) {
        expect(denominator % divisor === 0 && numerator % divisor === 0).toBe(false);
    }
}

function realPower(base: number, {numerator, denominator}: SignedRational) {
    const sign = base < 0 && Math.abs(numerator) % 2 === 1 ? -1 : 1;
    return sign * Math.abs(base) ** (numerator / denominator);
}

function exampleValues(base: RealRationalPowerProblem['base']): number[] {
    if (base.kind === 'number') return [base.value];
    if (base.domain === 'negative') return [-8, -0.5];
    return base.domain === 'nonnegative' ? [0, 0.5, 4] : [0.5, 4];
}

it.each(['root-power', 'numeric-expression', 'variable-expression'] as const)(
    'produces reduced real powers and exact rewrites for %s', relation => {
        const kinds = new Set<string>();
        const domains = new Set<string>();
        const signs = new Set<number>();
        let sawCancellation = false;
        const profiles = powerProfiles.flatMap((entry, profile) => entry.cases[0]!.relation === relation ? [profile] : []);
        for (let seed = 0; seed < profiles.length * 8; seed++) {
            setSeed(seed + 4817);
            const {base, exponent, rewrite} = generator.generate({profile: profiles[seed % profiles.length]!}).data;
            expect(base.kind).toBe(relation === 'numeric-expression' ? 'number' : 'variable');
            expectReduced(exponent);
            expect(exponent.denominator).toBeGreaterThan(1);
            expect(exponent.numerator).not.toBe(0);
            signs.add(Math.sign(exponent.numerator));
            domains.add(base.kind === 'number' ? String(Math.sign(base.value)) : base.domain);
            kinds.add(rewrite.kind);

            if (rewrite.kind === 'combine-rational-powers') {
                expectReduced(rewrite.combined);
                expect(Number.isInteger(rewrite.radicalIndex)).toBe(true);
                expect(rewrite.radicalIndex).toBeGreaterThan(1);
                const {numerator, denominator} = rewrite.combined;
                if (numerator === 0) {
                    sawCancellation = true;
                    expect(exampleValues(base)).not.toContain(0);
                }
                expect(numerator * exponent.denominator * rewrite.radicalIndex)
                    .toBe(denominator * (exponent.denominator + exponent.numerator * rewrite.radicalIndex));
            }
            for (const value of exampleValues(base)) {
                if (value < 0) expect(exponent.denominator % 2).toBe(1);
                if (value === 0) expect(exponent.numerator).toBeGreaterThan(0);
                const power = realPower(value, exponent);
                // Raising the selected real root to its integer index recovers the original integer power.
                const original = value ** exponent.numerator;
                expect((power ** exponent.denominator - original) / Math.max(1, Math.abs(original)))
                    .toBeCloseTo(0, 10);
                if (exponent.denominator % 2 === 0) expect(power).toBeGreaterThanOrEqual(0);
                if (rewrite.kind !== 'combine-rational-powers') continue;
                if (value < 0) {
                    expect(rewrite.radicalIndex % 2).toBe(1);
                    expect(rewrite.combined.denominator % 2).toBe(1);
                }
                if (value === 0) expect(rewrite.combined.numerator).toBeGreaterThan(0);
                const first = realPower(value, {numerator: 1, denominator: rewrite.radicalIndex});
                const result = realPower(value, rewrite.combined);
                expect((first * power - result) / Math.max(1, Math.abs(result))).toBeCloseTo(0, 10);
            }
        }
        const expectedKinds = relation === 'root-power' ? ['rational-power-to-radical']
            : ['combine-rational-powers', 'rational-power-to-radical'];
        expect([...kinds].sort()).toEqual(expectedKinds);
        const expectedDomains = relation === 'numeric-expression' ? ['-1', '0', '1']
            : relation === 'variable-expression' ? ['negative', 'nonnegative', 'positive'] : ['negative', 'positive'];
        expect([...domains].sort()).toEqual(expectedDomains);
        expect(signs).toEqual(new Set([-1, 1]));
        if (relation === 'variable-expression') expect(sawCancellation).toBe(true);
    }
);

it('replays a seeded sequence', () => {
    const draw = () => Array.from({length: 8}, (_, profile) => generator.generate({profile}).data);
    setSeed(349);
    const first = draw();
    setSeed(349);
    expect(draw()).toEqual(first);
});

it('rejects missing and unsupported profiles', () => {
    expect(() => generator.generate({})).toThrow('profile');
    const invalid: RealRationalPowerRelationsGeneratorConfig = {profile: -1};
    expect(() => generator.generate(invalid)).toThrow('supported rational power profile');
});
