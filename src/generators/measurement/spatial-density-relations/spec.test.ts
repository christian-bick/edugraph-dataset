import {Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {SpatialDensityRelationsGeneratorSchema} from './spec.ts';

it('selects the unit family and the spatial dimension independently', () => {
    const resolve = SpatialDensityRelationsGeneratorSchema.profile[1];
    expect(resolve([Scope.ImperialAreaScale])).toBe('imperial-area');
    expect(resolve([Scope.MetricAreaScale])).toBe('metric-area');
    expect(resolve([Scope.ImperialVolumeScale])).toBe('imperial-volume');
    expect(resolve([Scope.MetricVolumeScale])).toBe('metric-volume');
});
