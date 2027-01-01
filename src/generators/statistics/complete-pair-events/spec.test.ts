import {Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {CompletePairEventsGeneratorSchema, spec} from './spec.ts';

it('declares double counting and division of a common multiplicity', () => {
    expect(spec.generalLabels).toEqual(expect.arrayContaining([Area.DoubleCounting, Area.DivisionCountingPrinciple]));
    expect(CompletePairEventsGeneratorSchema).toEqual({});
});
