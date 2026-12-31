import {Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {extractConfig} from '../../../lib/utils.ts';
import {LandmarkLayoutsGeneratorSchema, spec} from './spec.ts';

it('declares a neutral spatial-position model shared by the two tasks', () => {
    expect(spec.generalLabels).toEqual([Area.SpatialPosition]);
    expect(extractConfig(LandmarkLayoutsGeneratorSchema, [Area.SpatialPosition]).config).toEqual({});
});
