import {Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {CategorySharesGeneratorSchema, spec} from './spec.ts';

it('declares shared relative-frequency data without selecting how a sector chart is presented', () => {
    expect(spec.generalLabels).toContain(Area.RelativeFrequency);
    expect(CategorySharesGeneratorSchema).toEqual({});
});
