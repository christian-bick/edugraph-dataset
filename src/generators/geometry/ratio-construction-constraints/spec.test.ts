import {Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {RatioConstructionConstraintsGeneratorSchema} from './spec.ts';

it('resolves each trigonometric ratio independently of the construction tool', () => {
    const resolve = RatioConstructionConstraintsGeneratorSchema.ratio[1];
    expect(resolve([Area.Sine])).toBe('sine');
    expect(resolve([Area.Cosine])).toBe('cosine');
    expect(resolve([Area.Tangent])).toBe('tangent');
});
