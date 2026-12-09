import {Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {spec} from './spec.ts';

it('supplies a region and an axis for a full rotation', () => {
    expect(spec.generalLabels).toEqual([Area.SolidOfRevolution, Area.Rotation]);
});
