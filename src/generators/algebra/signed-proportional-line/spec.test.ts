import {Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {SignedProportionalLineGeneratorSchema, spec} from './spec.ts';

it('supplies signed slope evidence without a presentation choice', () => {
    expect(spec.generalLabels).toEqual([Area.NumericFunction, Area.Equation, Area.DirectProportionalDependence, Area.Slope]);
    expect(SignedProportionalLineGeneratorSchema).toEqual({});
});
