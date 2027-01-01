import {Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {VariableSequenceSeedsGeneratorSchema} from './spec.ts';

it('maps the authored arithmetic and geometric sequence labels to different rules', () => {
    expect(VariableSequenceSeedsGeneratorSchema.rule[1]([Area.ArithmeticSequence])).toBe('add');
    expect(VariableSequenceSeedsGeneratorSchema.rule[1]([Area.GeometricSequence])).toBe('multiply');
});
