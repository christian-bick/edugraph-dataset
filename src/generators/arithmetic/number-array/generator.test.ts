import {describe, expect, it, vi} from 'vitest';
import {Scope} from 'edugraph-ts';
import * as rng from '../../../lib/random.ts';
import {hasCanonicalRangeWitness} from '../../../lib/canonical-numeric-range.ts';
import {NumberArrayGenerator} from './generator.ts';
import {arrayCandidates, arrayOperations, arrayProfiles, arrayQuantities, arrayOperands, arrayCountLabels} from './profiles.ts';

describe('NumberArrayGenerator canonical profiles', () => {
    const generator = new NumberArrayGenerator();
    it('strictly validates the resolved profile', () => {
        expect(() => generator.generate({})).toThrow();
        expect(() => generator.generate({operation: 'addition', profile: {} as never})).toThrow();
        expect(arrayCandidates('unsupported' as never, arrayProfiles[0].profile)).toEqual([]);
    });
    it('preserves every original array and every approved binary column count', () => {
        for (const [, operation] of arrayOperations) {
            const seen = new Set<string>();
            for (const {profile} of arrayProfiles) {
                if (profile.iterated) continue;
                for (const data of arrayCandidates(operation, profile)) {
                    expect(data.total).toBe(data.rows * data.columns);
                    expect(data.answer).toBe(operation === 'partitive-division' ? data.columns
                        : operation === 'quotative-division' ? data.rows : data.total);
                    seen.add(`${data.rows}x${data.columns}`);
                }
            }
            const expected = new Set<string>();
            for (let rows = 2; rows <= 5; rows++) for (let columns = 2;
                columns <= (operation === 'addition' && rows === 2 ? 20 : 5); columns++) expected.add(`${rows}x${columns}`);
            expect(seen).toEqual(expected);
        }
    });
    it('partitions each source array exactly once by count, widths and canonical band', () => {
        for (const [, operation] of arrayOperations) for (const iterated of [false, true]) {
            const seen = new Set<string>();
            for (const {profile, labels} of arrayProfiles.filter(item => item.profile.iterated === iterated)) {
                const candidates = arrayCandidates(operation, profile);
                for (const data of candidates) {
                    const operands = arrayOperands(data), count = operands.length;
                    expect(count).toBe(profile.operandCount);
                    expect(labels).toContain(arrayCountLabels[count - 2]);
                    expect(labels.includes(Scope.MultipleOperands)).toBe(count === 5);
                    expect(Math.min(...operands) < 10 ? 1 : 2).toBe(profile.smallestDigits);
                    expect(Math.max(...operands) < 10 ? 1 : 2).toBe(profile.largestDigits);
                    const division = operation === 'partitive-division' || operation === 'quotative-division';
                    expect(labels.includes(Scope.IntegerDividend)).toBe(division);
                    expect(labels.includes(Scope.IntegerDivisor)).toBe(division);
                    expect(labels.includes(Scope.SingleDigitDivisor)).toBe(division);
                    expect(labels.includes(data.total < 10 ? Scope.SingleDigitDividend : Scope.TwoDigitDividend)).toBe(division);
                    expect(hasCanonicalRangeWitness(arrayQuantities(data), profile.range)).toBe(true);
                    const key = `${data.rows}x${data.columns}`;
                    expect(seen.has(key)).toBe(false); seen.add(key);
                }
            }
            if (iterated) expect(seen.size).toBe(operation === 'addition' ? 12 : 0);
        }
    });
    it('retains every candidate in deterministic finite sampling', () => {
        for (const [, operation] of arrayOperations) for (const {profile} of arrayProfiles) {
            const candidates = arrayCandidates(operation, profile), config = {operation, profile};
            if (!candidates.length) { expect(generator.generate(config)).toBeNull(); continue; }
            for (let index = 0; index < candidates.length; index++) {
                const spy = vi.spyOn(rng, 'random').mockReturnValue((index + 0.5) / candidates.length);
                try { expect(generator.generate(config)!.data).toEqual(candidates[index]); }
                finally { spy.mockRestore(); }
            }
            rng.setSeed(17); const first = generator.generate(config);
            rng.setSeed(17); expect(generator.generate(config)).toEqual(first);
        }
    });
});
