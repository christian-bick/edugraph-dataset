import {Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {extractConfig} from '../../../lib/utils.ts';
import {MixedPlaneFiguresGeneratorSchema} from './spec.ts';

it.each([
    [[], 'step'], [[Area.Triangle], 'roof'], [[Area.HalfCircle, Area.Pi], 'cap'],
    [[Area.Triangle, Area.HalfCircle, Area.Pi], 'roof-and-cap']
] as const)('has one exact figure profile for %s', (labels, figure) => {
    expect(extractConfig(MixedPlaneFiguresGeneratorSchema, [...labels]).config).toEqual({figure});
});
