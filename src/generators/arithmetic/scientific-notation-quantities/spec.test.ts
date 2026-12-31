import {Area, Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {normalizeSchemaChoices} from '../../../lib/schema-choices.ts';
import {ScientificNotationQuantitiesGeneratorSchema as schema} from './spec.ts';

it('declares its owned mathematics', () => {
    expect(normalizeSchemaChoices(schema, [Area.NumericApproximation, Scope.NegativeExponent], 'generator')[0]?.alternatives).toHaveLength(1);
});

it('uses the raw measurements for both magnitude-comparison roles', () => {
    const [domain] = normalizeSchemaChoices(schema, [Area.Division], 'generator');
    expect(domain!.alternatives).toHaveLength(2);
    for (const {labels} of domain!.alternatives) {
        expect(labels).toEqual(expect.arrayContaining(labels.includes(Scope.NumbersWithNegatives)
            ? [Scope.DecimalDividend, Scope.DecimalDivisor]
            : [Scope.IntegerDividend, Scope.IntegerDivisor, Scope.MultipleDigitDividend, Scope.MultipleDigitDivisor,
                Scope.MultipleDigitSmallestOperand, Scope.MultipleDigitLargestOperand]));
    }
});
