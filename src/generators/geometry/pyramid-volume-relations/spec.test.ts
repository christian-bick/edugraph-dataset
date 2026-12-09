import {Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {spec} from './spec.ts';

it('owns the polygonal pyramid volume relation', () => {
    expect(spec.generalLabels).toEqual([Area.Pyramid, Area.VolumeCalculation, Area.Equation]);
});
