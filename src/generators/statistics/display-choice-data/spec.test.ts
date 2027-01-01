import {Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {DisplayChoiceDataGeneratorSchema, spec} from './spec.ts';

it('provides statistical variables for table-based display decisions', () => {
    expect(spec.generalLabels).toEqual([Area.StatisticalVariable]);
    expect(DisplayChoiceDataGeneratorSchema).toEqual({});
});
