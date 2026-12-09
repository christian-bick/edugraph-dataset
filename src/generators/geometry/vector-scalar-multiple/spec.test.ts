import {Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {VectorScalarMultipleGeneratorSchema} from './spec.ts';

it('distinguishes all three calculated attributes and the drawing task', () => {
    const resolve = VectorScalarMultipleGeneratorSchema.quantity[1];
    expect(resolve([])).toBe('drawing');
    expect(resolve([Area.VectorComponents])).toBe('components');
    expect(resolve([Area.VectorMagnitude])).toBe('magnitude');
    expect(resolve([Area.VectorDirection])).toBe('direction');
});
