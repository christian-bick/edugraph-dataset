import {Area, Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {extractConfig} from '../../../lib/utils.ts';
import {FixedProductQuantitiesGeneratorSchema, spec} from './spec.ts';

it('provides a fixed-distance relation in kilometres and hours', () => {
    expect(spec.generalLabels).toEqual(expect.arrayContaining([Area.InverseProportionalDependence, Scope.KilometerScale, Scope.HourIntervals]));
    expect(extractConfig(FixedProductQuantitiesGeneratorSchema, [...spec.generalLabels!]).config).toEqual({});
});
