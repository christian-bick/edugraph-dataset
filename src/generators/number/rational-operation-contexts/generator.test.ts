import {describe, expect, it, vi} from 'vitest';
import * as rng from '../../../lib/random.ts';
import {RationalOperationContextsGenerator} from './generator.ts';

describe('RationalOperationContextsGenerator', () => {
    it('validates missing and unsupported operations before sampling', () => {
        const generator = new RationalOperationContextsGenerator();
        const draw = vi.spyOn(rng, 'random');
        try {
            expect(() => generator.generate({})).toThrow(/operation/);
            expect(() => generator.generate({operation: 'subtraction'} as never)).toThrow(/addition/);
            expect(draw).not.toHaveBeenCalled();
        } finally { draw.mockRestore(); }
    });

    it.each(['addition', 'multiplication', 'division-decimals', 'division-mixed', 'division-integers'] as const)('replays %s and random continuation', operation => {
        const generator = new RationalOperationContextsGenerator();
        rng.setSeed(81);
        const first = generator.generate({operation});
        const continuation = rng.random();
        rng.setSeed(81);
        expect(generator.generate({operation})).toEqual(first);
        expect(rng.random()).toBe(continuation);
    });
});
