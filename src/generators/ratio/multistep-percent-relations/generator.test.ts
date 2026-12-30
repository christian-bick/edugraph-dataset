import {describe, expect, it} from 'vitest';
import {GeneratorValidationError} from '../../../lib/errors.ts';
import {getRandomState, setSeed} from '../../../lib/random.ts';
import {MultistepPercentRelationsGenerator} from './generator.ts';

describe('multistep percent relation generation', () => {
    it('rejects missing and malformed mathematical profiles before drawing', () => {
        const generator = new MultistepPercentRelationsGenerator();
        setSeed(23);
        const state = getRandomState();
        for (const config of [null, {}, {profile: 'percent'}, {profile: []}]) {
            expect(() => generator.generate(config as never)).toThrow(GeneratorValidationError);
        }
        expect(getRandomState()).toBe(state);
    });

    it.each(['linked-percent-adjustments', 'simple-interest', 'percent-change', 'percent-error'] as const)('replays %s and its random continuation', profile => {
        const generator = new MultistepPercentRelationsGenerator();
        setSeed(31);
        const first = generator.generate({profile});
        expect(first.data.kind).toBe(profile);
        const continuation = getRandomState();
        setSeed(31);
        expect(generator.generate({profile})).toEqual(first);
        expect(getRandomState()).toBe(continuation);
    });
});
