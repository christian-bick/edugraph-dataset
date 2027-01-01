import {Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {IntegralRegionBoundariesGeneratorSchema} from './spec.ts';

it('selects the boundary model for each requested integral', () => {
    const resolve = IntegralRegionBoundariesGeneratorSchema.profile[1];
    expect(resolve([Area.AreaIntegration])).toBe('area');
    expect(resolve([Area.DiskWasherIntegration, Area.SolidOfRevolution])).toBe('volume');
});
