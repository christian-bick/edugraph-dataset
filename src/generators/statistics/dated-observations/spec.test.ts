import {Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {DatedObservationsGeneratorSchema, spec} from './spec.ts';

it('declares one source of observations for constructing and interpreting the chart', () => {
    expect(spec.generalLabels).toContain(Area.StatisticalVariable);
    expect(DatedObservationsGeneratorSchema).toEqual({});
});
