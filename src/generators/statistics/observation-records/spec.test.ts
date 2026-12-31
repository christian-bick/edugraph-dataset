import {Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {extractConfig} from '../../../lib/utils.ts';
import {ObservationRecordsGeneratorSchema, spec} from './spec.ts';

it('declares the observed variable independently of its table representation', () => {
    expect(spec.generalLabels).toEqual([Area.StatisticalVariable]);
    expect(extractConfig(ObservationRecordsGeneratorSchema, [Area.StatisticalVariable]).config).toEqual({});
});
