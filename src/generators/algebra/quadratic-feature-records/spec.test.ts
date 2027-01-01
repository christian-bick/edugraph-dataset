import {Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {QuadraticFeatureRecordsGeneratorSchema} from './spec.ts';

it('distinguishes the extremum and zero-coordinate evidence', () => {
    const resolve = QuadraticFeatureRecordsGeneratorSchema.feature[1];
    expect(resolve([Area.FunctionExtrema])).toBe('extremum');
    expect(resolve([Area.FunctionZeros])).toBe('zeros');
});
