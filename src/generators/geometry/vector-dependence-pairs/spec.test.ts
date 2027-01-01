import {Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {VectorDependencePairsGeneratorSchema} from './spec.ts';

it('resolves the coordinate dimension', () => {
    const resolve = VectorDependencePairsGeneratorSchema.dimension[1];
    expect(resolve([Scope.TwoDimensional])).toBe(2);
    expect(resolve([Scope.ThreeDimensional])).toBe(3);
});
