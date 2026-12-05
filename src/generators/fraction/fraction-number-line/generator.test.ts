import {afterEach, describe, expect, it, vi} from 'vitest';
import {createCanonicalNumericRange} from '../../../lib/canonical-numeric-range.ts';
import {GeneratorValidationError} from '../../../lib/errors.ts';
import * as rng from '../../../lib/random.ts';
import {FractionNumberLineGenerator} from './generator.ts';

const generator = new FractionNumberLineGenerator();
const profile = {kind: 'improper', range: createCanonicalNumericRange(20), denominator: 8} as const;
afterEach(() => vi.restoreAllMocks());

describe('FractionNumberLineGenerator', () => {
    it('replays the endpoint and complete ordered unit steps for a selected profile', () => {
        rng.setSeed('fraction-count-ranges');
        const first = generator.generate({numberProfile: profile});
        rng.setSeed('fraction-count-ranges');
        expect(generator.generate({numberProfile: profile})).toEqual(first);
        const {numerator} = first.data;
        expect(numerator).toBeGreaterThan(10);
        expect(first.data).toEqual({task: 'locate-fraction', numerator, denominator: 8, wholeCount: 2,
            steps: Array.from({length: numerator}, (_, i) => ({fromNumerator: i, toNumerator: i + 1}))});
    });

    it('rejects malformed, unsupported and empty profiles before sampling', () => {
        const random = vi.spyOn(rng, 'random');
        expect(() => generator.generate({})).toThrow(GeneratorValidationError);
        for (const numberProfile of [
            {...profile, kind: 'other'}, {...profile, range: null}, {...profile, range: createCanonicalNumericRange(100)},
            {...profile, range: createCanonicalNumericRange(10, 5)}, {...profile, range: {min: 0, max: 5}},
            {...profile, range: {...profile.range, minimumBelow: 10}}, {...profile, denominator: 5},
            {...profile, denominator: 2}, {...profile, kind: 'unit'}, {...profile, kind: 'nonunit'}
        ]) expect(() => generator.generate({numberProfile} as never)).toThrow(GeneratorValidationError);
        expect(random).not.toHaveBeenCalled();
    });
});
