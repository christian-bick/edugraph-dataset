import {Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {extractConfig} from '../../../lib/utils.ts';
import {ProportionalDependencePairsGeneratorSchema, spec} from './spec.ts';

it('provides both forms of proportion in the same mathematical payload', () => {
    expect(spec.generalLabels).toEqual(expect.arrayContaining([Area.DirectProportionalDependence, Area.InverseProportionalDependence]));
    expect(extractConfig(ProportionalDependencePairsGeneratorSchema, [...spec.generalLabels!]).config).toEqual({});
});
