import {Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {GeometricIdealizationScenesGeneratorSchema} from './spec.ts';

it('matches the ideal cylinder or rectangle with the corresponding measure', () => {
    const resolve = GeometricIdealizationScenesGeneratorSchema.scene[1];
    expect(resolve([Area.RightCircularCylinder, Area.VolumeCalculation])).toBe('trunk');
    expect(resolve([Area.Rectangle, Area.AreaCalculation])).toBe('plot');
});
