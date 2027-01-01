import {Area, Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {DimensionedGeometricScenesGeneratorSchema} from './spec.ts';

it('resolves ordered planar pairs and spatial coordinate frames independently', () => {
    const resolve = DimensionedGeometricScenesGeneratorSchema.dimension[1];
    expect(resolve([Scope.TwoDimensional, Area.CoordinateAxes, Area.OrderedCoordinatePair])).toBe(2);
    expect(resolve([Scope.ThreeDimensional, Area.CartesianSpace])).toBe(3);
});
