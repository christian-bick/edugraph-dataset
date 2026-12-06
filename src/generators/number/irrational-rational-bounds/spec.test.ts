import {Area, Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {normalizeSchemaChoices} from '../../../lib/schema-choices.ts';
import {IrrationalRationalBoundsGeneratorSchema as schema} from './spec.ts';

it('resolves the selected ontology labels to one supported witness', () => {
    expect(normalizeSchemaChoices(schema, [Area.NumericInequality, Scope.Less], 'generator')[0]?.alternatives)
        .toEqual([expect.objectContaining({labels: [Scope.Less, Area.NumericInequality]})]);
});
