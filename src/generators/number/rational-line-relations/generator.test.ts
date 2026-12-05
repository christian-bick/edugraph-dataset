import {describe, expect, it} from 'vitest';
import {GeneratorValidationError} from '../../../lib/errors.ts';
import {getRandomState, setSeed} from '../../../lib/random.ts';
import {isRationalLineRelationProblem} from '../../../types/problem-guards/rational-line-relations.ts';
import {RationalLineRelationsGenerator} from './generator.ts';

describe('rational line relations', () => {
    it('rejects unsupported configurations before consuming entropy', () => {
        const generator = new RationalLineRelationsGenerator();
        setSeed(23);
        const state = getRandomState();
        for (const config of [null, {}, {relation: 'unsupported'}, {relation: []}]) {
            expect(() => generator.generate(config as never)).toThrow(GeneratorValidationError);
        }
        expect(getRandomState()).toBe(state);
    });

    it.each(['directed-sum', 'subtract-as-inverse', 'distance'] as const)('replays %s and its random continuation', relation => {
        const generator = new RationalLineRelationsGenerator();
        setSeed(31);
        const first = generator.generate({relation});
        const continuation = getRandomState();
        expect(isRationalLineRelationProblem(first.data)).toBe(true);
        setSeed(31);
        expect(generator.generate({relation})).toEqual(first);
        expect(getRandomState()).toBe(continuation);
    });
});
