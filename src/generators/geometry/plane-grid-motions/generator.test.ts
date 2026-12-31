import {expect, it} from 'vitest';
import {GeneratorValidationError} from '../../../lib/errors.ts';
import {setSeed} from '../../../lib/random.ts';
import {isPlaneGridMotionProblem, planeGridMotions} from '../../../types/problem-guards/plane-grid-motion.ts';
import {PlaneGridMotionsGenerator} from './generator.ts';

const generator = new PlaneGridMotionsGenerator();

it.each(planeGridMotions)('draws and replays each axis and turn orientation under the %s request', motion => {
    const axes = new Set<string>();
    const turns = new Set<number>();
    for (let seed = 0; seed < 80; seed++) {
        setSeed(seed);
        const first = generator.generate({motion});
        setSeed(seed);
        expect(generator.generate({motion})).toEqual(first);
        expect(first.data.motion).toBe(motion);
        expect(isPlaneGridMotionProblem(first.data)).toBe(true);
        axes.add(first.data.reflection.axis);
        turns.add(first.data.rotation.quarterTurns);
    }
    expect(axes).toEqual(new Set(['vertical', 'horizontal']));
    expect(turns).toEqual(new Set([1, 3]));
});

it('requires one supported motion', () => {
    expect(() => generator.generate({})).toThrow(GeneratorValidationError);
    expect(() => generator.generate({motion: 'dilation' as 'translation'})).toThrow(GeneratorValidationError);
});
