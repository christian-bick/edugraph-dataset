import {describe, expect, it} from 'vitest';
import {createCanonicalNumericRange, hasCanonicalRangeWitness} from '../../../lib/canonical-numeric-range.ts';
import {legacySequenceFrames, sequenceFrames, sequenceFramesForRange, sequenceRangeProfiles, type SequenceStep} from './numeric-domain.ts';

describe('canonical number-sequence support', () => {
    it.each([1, 5, 10, 100] as const)(
        'partitions every step%s sequence exactly once by range and multiples', step => {
            const source = sequenceFrames(step).map(data => data.sequence.join(','));
            const partition = sequenceRangeProfiles.flatMap(profile => [false, true].flatMap(multiples => {
                const frames = sequenceFramesForRange(step, multiples, profile.range);
                for (const data of frames) {
                    expect(hasCanonicalRangeWitness(data.sequence, profile.range)).toBe(true);
                    expect(data.sequence.length >= 2 && data.sequence.length <= 10).toBe(true);
                    expect(data.stepSize).toBe(step);
                    expect(data.sequence.slice(1).every((value, i) => value - data.sequence[i] === step)).toBe(true);
                    if (step === 10) expect(data.sequence.every(value => value % 10 === 0)).toBe(multiples);
                    else expect(multiples).toBe(false);
                }
                return frames;
            }));
            expect(partition).toHaveLength(new Set(source).size);
            expect(new Set(partition.map(data => data.sequence.join(',')))).toEqual(new Set(source));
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
