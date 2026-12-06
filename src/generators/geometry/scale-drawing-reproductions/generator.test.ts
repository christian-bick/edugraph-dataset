import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {isScaleDrawingFigureProblem} from '../../../types/problem-guards/scale-drawing-figure.ts';
import {ScaleDrawingReproductionsGenerator} from './generator.ts';

it('replays a second valid drawing of the same original site', () => {
    const generator = new ScaleDrawingReproductionsGenerator();
    setSeed(7);
    const first = generator.generate().data;
    expect(first.profile).toBe('reproduce');
    expect(isScaleDrawingFigureProblem(first)).toBe(true);
    setSeed(7);
    expect(generator.generate().data).toEqual(first);
});
