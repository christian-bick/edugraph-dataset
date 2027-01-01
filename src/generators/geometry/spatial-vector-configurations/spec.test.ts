import {Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {SpatialVectorConfigurationsGeneratorSchema} from './spec.ts';

it('keeps the geometric cosine law and perpendicular dot product routes distinct', () => {
    const resolve = SpatialVectorConfigurationsGeneratorSchema.profile[1];
    expect(resolve([Area.CoordinateDistance, Area.LawOfCosines, Area.AngleCalculation])).toBe('cosine-angle');
    expect(resolve([Area.VectorOrthogonality, Area.VectorMagnitude, Area.DotProduct, Area.RightAngle])).toBe('perpendicular');
});
