import {Area, Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {extractConfig} from '../../../lib/utils.ts';
import {ShapeDissectionScenesGeneratorSchema, spec} from './spec.ts';

it('declares a plane decomposition without choosing a learner action', () => {
    expect(spec.generalLabels).toEqual([Area.ShapeDecomposition, Scope.TwoDimensional]);
    expect(extractConfig(ShapeDissectionScenesGeneratorSchema, [Area.ShapeDecomposition]).config).toEqual({});
});
