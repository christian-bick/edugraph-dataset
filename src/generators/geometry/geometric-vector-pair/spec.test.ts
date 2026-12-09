import {Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {GeometricVectorPairGeneratorSchema} from './spec.ts';

it('selects the three construction forms independently', () => {
    const resolve = GeometricVectorPairGeneratorSchema.construction[1];
    expect(resolve([Area.Translation])).toBe('head-to-tail');
    expect(resolve([Area.Parallelogram])).toBe('parallelogram');
    expect(resolve([Area.Difference])).toBe('difference');
    expect(resolve([Area.VectorMagnitude, Area.VectorDirection])).toBe('polar');
});
