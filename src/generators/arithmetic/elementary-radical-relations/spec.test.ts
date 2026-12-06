import {Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {normalizeSchemaChoices} from '../../../lib/schema-choices.ts';
import {ElementaryRadicalRelationsGeneratorSchema as schema} from './spec.ts';

it('resolves the selected ontology labels to one supported witness', () => {
    const profiles = normalizeSchemaChoices(schema, [Scope.IntegerNumbers], 'generator')[0]?.alternatives;
    expect(profiles).toHaveLength(3);
    for (const profile of profiles ?? []) expect(profile.labels).toContain(Scope.IntegerNumbers);
});
