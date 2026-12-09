import {expect, it, vi} from 'vitest';
import {GeneratorValidationError} from '../../../lib/errors.ts';
import {setSeed} from '../../../lib/random.ts';
import {transformPoint} from '../plane-motion-math.ts';
import * as transformations from '../plane-transformation-draw.ts';
import {PlanePointFunctionRelationsGenerator} from './generator.ts';

it('reports when the shared draw supplies no point map', () => {
    const draw = vi.spyOn(transformations, 'drawPlaneTransformation').mockReturnValueOnce(null);
    try {
        expect(() => new PlanePointFunctionRelationsGenerator().generate()).toThrow(GeneratorValidationError);
        expect(draw).toHaveBeenCalledWith('coordinates', [expect.any(String)]);
    } finally {
        draw.mockRestore();
    }
});

it('gives a well-defined point image for the established example and other plane coordinates', () => {
    const generator = new PlanePointFunctionRelationsGenerator();
    const seen = new Set<string>();
    for (let seed = 0; seed <= 30; seed++) {
        setSeed(12413 * seed);
        const trial = generator.generate().data.map.trials[0]!;
        const motion = trial.motions[0]!;
        seen.add(motion.kind);
        expect(trial.stages[0]!.map(point => transformPoint(point, motion))).toEqual(trial.stages[1]);
        expect(transformPoint([21, -19], motion).every(Number.isFinite)).toBe(true);
    }
    expect(seen).toEqual(new Set(['translation', 'rotation', 'reflection', 'dilation']));
});
