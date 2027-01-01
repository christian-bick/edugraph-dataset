import {Area, Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {spec, UnshiftedSineModelsGeneratorSchema} from './spec.ts';

it('describes an unshifted periodic model in radians independently of the graph window', () => {
    expect(spec.generalLabels).toEqual(expect.arrayContaining([Area.FunctionPeriodicity, Area.Sine, Scope.RadianScale]));
    expect(UnshiftedSineModelsGeneratorSchema).toEqual({});
});
