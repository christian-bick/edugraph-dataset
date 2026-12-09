import {Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {spec} from './spec.ts';

it('claims a uniform random source for contrasting allocations', () => {
    expect(spec.generalLabels).toEqual([Area.DiscreteUniformDistribution]);
});
