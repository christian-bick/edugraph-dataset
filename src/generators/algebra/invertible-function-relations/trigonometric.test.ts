import {Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {generateWithLabels} from '../../../lib/utils.ts';
import {isTrigonometricBranch} from '../../../types/trigonometric-branch-problems.ts';
import generator from './generator.ts';

it.each([['sine', Area.Sine, Math.sin], ['cosine', Area.Cosine, Math.cos], ['tangent', Area.Tangent, Math.tan]] as const)(
    'keeps the original and exchange relations exact across translated %s branches', (family, label, f) => {
        const shifts = new Set<number>(), candidateShifts = new Set<number>();
        for (let seed = 0; seed < 80; seed++) {
            setSeed(seed);
            const {data} = generator.generate({relation: `${family}-branch` as const});
            expect(isTrigonometricBranch(data)).toBe(true);
            shifts.add(data.shift);
            candidateShifts.add(data.candidateShift);
            const {lower, upper, closed} = data.domain;
            expect(closed).toBe(family !== 'tangent');
            expect(data.image).toBe(closed ? 'unit-interval' : 'all-reals');
            for (const {twelfthsOfPi, output} of data.pairs) {
                expect(f(twelfthsOfPi * Math.PI / 12)).toBeCloseTo(output);
                expect(closed ? lower <= twelfthsOfPi && twelfthsOfPi <= upper : lower < twelfthsOfPi && twelfthsOfPi < upper).toBe(true);
            }
            expect(f(data.collision.first * Math.PI / 12)).toBeCloseTo(f(data.collision.second * Math.PI / 12));
            expect(data.collision.first).not.toBe(data.collision.second);
            expect(isTrigonometricBranch({...data, period: 10})).toBe(false);
            expect(isTrigonometricBranch({...data, domain: {...data.domain, closed: !closed}})).toBe(false);
        }
        expect(shifts.size).toBe(3);
        expect(candidateShifts.size).toBe(3);
        const drawn = generateWithLabels(generator, [Area.FunctionDomain, Area.FunctionMonotonicity, Area.FunctionInversion, label]);
        expect(drawn?.data.family).toBe(family);
    });

it('gives each visible tangent restriction and repeated-output witness exactly one canonical payload', () => {
    const witnesses = new Map<string, unknown>();
    for (let seed = 0; seed < 100; seed++) {
        setSeed(seed);
        const {data} = generator.generate({relation: 'tangent-branch'});
        const key = JSON.stringify([data.domain, data.collision]);
        if (witnesses.has(key)) expect(data).toEqual(witnesses.get(key));
        else witnesses.set(key, data);
    }
    expect(witnesses.size).toBe(9);
});
