import {Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {SurveyOutputGeneratorSchema, spec} from './spec.ts';

it('supplies a common statistical variable and frequency distribution to both survey views', () => {
    expect(spec.generalLabels).toEqual([Area.StatisticalVariable, Area.FrequencyDistribution]);
    expect(SurveyOutputGeneratorSchema).toEqual({});
});
