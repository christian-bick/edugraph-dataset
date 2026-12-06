import {describe, expect, it} from 'vitest';
import {GeneratorValidationError} from '../../../lib/errors.ts';
import {getRandomState, setSeed} from '../../../lib/random.ts';
import {isMultistepRatioProblem} from '../../../types/problem-guards/multistep-ratio.ts';
import {MultistepRatioRelationsGenerator} from './generator.ts';

describe('multistep ratio relations', () => {
    it('rejects a missing configuration before drawing', () => {
        const generator = new MultistepRatioRelationsGenerator();
        setSeed(23);
        const state = getRandomState();
        expect(() => generator.generate(null as never)).toThrow(GeneratorValidationError);
        expect(getRandomState()).toBe(state);
    });

    it('replays the exact recipe, both amounts and random continuation independently of previous draws', () => {
        const generator = new MultistepRatioRelationsGenerator();
        setSeed(17);
        const first = generator.generate({});
        const finalState = getRandomState();
        const expected = structuredClone(first);
        first.data.ingredients[0].firstBatchAmount.numerator = 0;
        first.data.secondBatchScale.denominator = 1;
        setSeed(17);
        const replay = generator.generate({});
        expect(replay).toEqual(expected);
        expect(getRandomState()).toBe(finalState);
        expect(isMultistepRatioProblem(replay.data)).toBe(true);
    });
});
