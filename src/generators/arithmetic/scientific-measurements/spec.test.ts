import {Area, Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {normalizeSchemaChoices} from '../../../lib/schema-choices.ts';
import {ScientificMeasurementsGeneratorSchema as schema, spec} from './spec.ts';

it('uses the original rate and conversion factor for both operation and widths, with no range claim', () => {
    const labels = (sign: string) => normalizeSchemaChoices(schema, [sign], 'generator')[0]!.alternatives[0]!.labels;
    expect(labels(Scope.NumbersWithNegatives)).toEqual([
        Scope.RationalNumbers, Scope.NumbersWithNegatives, Area.Multiplication
    ].sort());
    expect(labels(Scope.NumbersWithoutNegatives)).toEqual([
        Scope.IntegerNumbers, Scope.NumbersWithoutNegatives, Area.Division, Scope.IntegerDividend,
        Scope.FourDigitDividend, Scope.IntegerDivisor, Scope.MultipleDigitDivisor,
        Scope.MultipleDigitSmallestOperand, Scope.FourDigitLargestOperand
    ].sort());
    expect(spec.generalLabels).toContain(Scope.TwoOperands);
});
