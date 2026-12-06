import {Area, Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {normalizeSchemaChoices} from '../../../lib/schema-choices.ts';
import {ScientificNotationQuantitiesGeneratorSchema as schema} from './spec.ts';

it('declares its owned mathematics', () => {
    expect(normalizeSchemaChoices(schema, [Area.NumericApproximation, Scope.NegativeExponent], 'generator')[0]?.alternatives).toHaveLength(1);
});
