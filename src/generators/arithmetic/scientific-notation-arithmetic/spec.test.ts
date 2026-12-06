import {Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {normalizeSchemaChoices} from '../../../lib/schema-choices.ts';
import {ScientificNotationArithmeticGeneratorSchema as schema} from './spec.ts';

it('declares its owned mathematics', () => {
    expect(normalizeSchemaChoices(schema, [Area.Division], 'generator')[0]?.alternatives).toHaveLength(1);
});
