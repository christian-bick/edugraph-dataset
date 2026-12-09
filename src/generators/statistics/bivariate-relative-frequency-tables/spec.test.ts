import {Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {spec} from './spec.ts';

it('declares both frequency claims supplied by the same labeled count table', () => {
    expect(spec.generalLabels).toEqual([Area.FrequencyDistribution, Area.ConditionalRelativeFrequency]);
});
