import {Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {normalizeSchemaChoices} from '../../../lib/schema-choices.ts';
import {NumericalExponentIdentitiesGeneratorSchema as schema} from './spec.ts';

it('resolves the selected ontology labels to one supported witness', () => {
    expect(normalizeSchemaChoices(schema, [Scope.NegativeExponent], 'generator')[0]?.alternatives)
        .toEqual([expect.objectContaining({labels: expect.arrayContaining([
            Scope.NegativeExponent, Scope.NumbersWithNegatives, Scope.NumbersWithoutZero
        ])})]);
});
