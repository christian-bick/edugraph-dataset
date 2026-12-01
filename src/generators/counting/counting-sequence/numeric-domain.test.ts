import {describe, expect, it} from 'vitest';
import {createCanonicalNumericRange, hasCanonicalRangeWitness} from '../../../lib/canonical-numeric-range.ts';
import {legacySequenceFrames, sequenceFrames, sequenceFramesForRange, sequenceRangeProfiles, type SequenceStep} from './numeric-domain.ts';

function originalFrames(step: number, multiples: boolean) {
    const result = new Set<string>();
    for (const max of [5, 10, 20, 100, 120, 1000]) for (const min of [0, 5, 10, 20, 100, 120]) {
        if (min >= max) continue;
        const first = multiples ? Math.ceil(Math.max(1, min) / 10) * 10 : Math.max(1, min);
        const last = multiples ? Math.floor(max / 10) * 10 : max;
        const starts = Math.floor((last - step - first) / step) + 1;
        for (let draw = 0; draw < starts; draw++) {
            const start = first + draw * step;
            const length = Math.min(step === 1 && last < 100 ? 6 : 10, Math.floor((last - start) / step) + 1);
            result.add(Array.from({length}, (_, index) => start + index * step).join(','));
        }
    }
    return result;
}

describe('canonical number-sequence support', () => {
    it.each([[1, false], [5, false], [10, false], [100, false], [10, true]] as const)(
        'retains the old step%s/multiples%s source domain for partition proofs', (step, multiples) => {
            expect(new Set(legacySequenceFrames(step, multiples).map(data => data.sequence.join(','))))
                .toEqual(originalFrames(step, multiples));
        });

    it.each([1, 5, 10, 100] as const)(
        'partitions every old step%s frame exactly once without expanding support', step => {
            const old = new Set([...originalFrames(step, false), ...(step === 10 ? originalFrames(step, true) : [])]);
            expect(new Set(sequenceFrames(step).map(data => data.sequence.join(',')))).toEqual(old);
            const partition = sequenceRangeProfiles.flatMap(profile => [false, true].flatMap(multiples => {
                const frames = sequenceFramesForRange(step, multiples, profile.range);
                for (const data of frames) {
                    expect(hasCanonicalRangeWitness(data.sequence, profile.range)).toBe(true);
                    if (step === 10) expect(data.sequence.every(value => value % 10 === 0)).toBe(multiples);
                    else expect(multiples).toBe(false);
                }
                return frames;
            }));
            expect(partition).toHaveLength(old.size);
            expect(new Set(partition.map(data => data.sequence.join(',')))).toEqual(old);
        });

    it('keeps the existing hundred-step support even when its values happen to be multiples of ten', () => {
        const range = createCanonicalNumericRange(1000, 100);
        expect(sequenceFramesForRange(100, false, range).some(data => data.sequence.every(value => value % 10 === 0))).toBe(true);
        expect(sequenceFramesForRange(100, true, range)).toEqual([]);
    });

    it('includes ordinary endpoints and omits the universal floor without treating an implicit step as an operand', () => {
        const data = {sequence: [100, 110, 120], stepSize: 10};
        const range = createCanonicalNumericRange(120, 100);
        expect(sequenceFramesForRange(10, true, range)).toContainEqual(data);
        expect(sequenceFramesForRange(10, false, range)).not.toContainEqual(data);
        expect(hasCanonicalRangeWitness([...data.sequence, data.stepSize], range)).toBe(false);
        expect(sequenceRangeProfiles.every(profile => profile.range.min !== profile.range.max)).toBe(true);
        expect(sequenceFramesForRange(100, false, createCanonicalNumericRange(100))).toEqual([]);
    });

    it('rejects unsupported step/multiple and malformed range combinations', () => {
        expect(legacySequenceFrames(2 as SequenceStep, false)).toEqual([]);
        expect(legacySequenceFrames(1, true)).toEqual([]);
        for (const range of [undefined, {}, {min: 0, max: 1000}, createCanonicalNumericRange(10000)]) {
            expect(sequenceFramesForRange(1, false, range as never)).toEqual([]);
        }
        expect(legacySequenceFrames(1, false)).toBe(legacySequenceFrames(1, false));
    });
});
