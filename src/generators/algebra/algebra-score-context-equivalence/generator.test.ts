import {expect, it, vi} from 'vitest';
import * as rng from '../../../lib/random.ts';
import {isAlgebraScoreContextProblem} from '../../../types/problem-guards/algebra-score-context.ts';
import {AlgebraScoreContextEquivalenceGenerator} from './generator.ts';

it('excludes zero adjustments, offsets and final coefficients in every score frame', () => {
    const generator = new AlgebraScoreContextEquivalenceGenerator();
    const draw = vi.spyOn(rng, 'random');
    try {
        const scenes = new Set<string>();
        for (let multiplier = 0; multiplier < 7; multiplier++) for (let offset = 0; offset < 8; offset++) {
            draw.mockReturnValueOnce((multiplier + 0.5) / 7).mockReturnValueOnce((offset + 0.5) / 8);
            const {data} = generator.generate({});
            expect(isAlgebraScoreContextProblem(data)).toBe(true);
            const {adjustmentMultiplier, preliminaryOffset} = data.scoreContext;
            expect(adjustmentMultiplier.numerator).not.toBe(0);
            expect(preliminaryOffset.numerator).not.toBe(0);
            const {constant, coefficients} = data.validIdentity.universalProof.commonNormalForm;
            expect(constant.numerator).not.toBe(0);
            expect(coefficients).toHaveLength(1);
            expect(coefficients[0]!.coefficient.numerator).not.toBe(0);
            expect(data.comparison.kind).toBe('equivalent');
            scenes.add(JSON.stringify(data.scoreContext));
        }
        expect(scenes.size).toBe(56);
        expect(draw).toHaveBeenCalledTimes(112);
    } finally { draw.mockRestore(); }
});

it('replays a fixed story and validates the empty config', () => {
    const generator = new AlgebraScoreContextEquivalenceGenerator();
    expect(() => generator.generate(null as never)).toThrow('Configuration object');
    rng.setSeed(12);
    const sample = generator.generate({});
    rng.setSeed(12);
    expect(generator.generate({})).toEqual(sample);
});
