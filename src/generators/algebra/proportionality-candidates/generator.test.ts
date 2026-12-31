import {describe, expect, it, vi} from 'vitest';
import * as rng from '../../../lib/random.ts';
import {ProportionalityCandidatesGenerator} from './generator.ts';

describe('ProportionalityCandidatesGenerator', () => {
    it('validates its config before drawing any quantities', () => {
        const draw = vi.spyOn(rng, 'random');
        try {
            const generator = new ProportionalityCandidatesGenerator();
            expect(() => generator.generate(null as never)).toThrow(/Configuration object/);
            expect(draw).not.toHaveBeenCalled();
        } finally { draw.mockRestore(); }
    });

    it('replays the whole curve, evidence, and random continuation for a fixed seed', () => {
        const generator = new ProportionalityCandidatesGenerator();
        rng.setSeed(728);
        const problem = generator.generate({range: 5});
        const continuation = rng.random();
        rng.setSeed(728);
        expect(generator.generate({range: 5})).toEqual(problem);
        expect(rng.random()).toBe(continuation);
    });
});
