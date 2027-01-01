import {Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {SpatialDistanceConfigurationsGeneratorSchema} from './spec.ts';

it('distinguishes projection from a point and skew separation between lines', () => {
    const resolve = SpatialDistanceConfigurationsGeneratorSchema.profile[1];
    expect(resolve([Area.Point, Area.NormalVectorEquation, Area.CoordinateDistance, Area.OrthogonalProjection])).toBe('point-plane');
    expect(resolve([Area.LineParametrization, Area.SkewLines, Area.CoordinateDistance, Area.OrthogonalProjection])).toBe('line-line-skew');
});
