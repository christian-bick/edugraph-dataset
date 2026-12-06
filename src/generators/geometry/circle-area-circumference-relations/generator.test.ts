import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {isCircleMeasureRelationProblem} from '../../../types/problem-guards/circle-measure-relation.ts';
import {CircleAreaCircumferenceRelationsGenerator} from './generator.ts';

it('replays the exact area and circumference coefficients of a single circle', () => {
    const generator = new CircleAreaCircumferenceRelationsGenerator();
    setSeed(7);
    const first = generator.generate().data;
    expect(first.profile).toBe('area-circumference');
    expect(isCircleMeasureRelationProblem(first)).toBe(true);
    setSeed(7);
    expect(generator.generate().data).toEqual(first);
});
