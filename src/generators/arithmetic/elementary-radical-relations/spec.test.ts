import {Area, Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {normalizeSchemaChoices} from '../../../lib/schema-choices.ts';
import {ElementaryRadicalRelationsGeneratorSchema as schema} from './spec.ts';

it('resolves the selected ontology labels to one supported witness', () => {
    const profiles = normalizeSchemaChoices(schema, [Scope.IntegerNumbers], 'generator')[0]?.alternatives;
    expect(profiles).toHaveLength(4);
    expect(profiles?.filter(({labels}) => labels.includes(Scope.NumbersSmaller20))).toHaveLength(1);
    for (const profile of profiles ?? []) expect(profile.labels).toContain(Scope.IntegerNumbers);
});

it('requires the explicit defining power conjunction for the explanation domain', () => {
    const labels = [Area.Exponentiation, Scope.IntegerNumbers];
    const profiles = normalizeSchemaChoices(schema, labels, 'generator')[0]?.alternatives;
    expect(profiles).toHaveLength(6);
    expect(profiles?.every(profile => [...labels, Scope.SingleOperand].every(label => profile.labels.includes(label)))).toBe(true);
    expect(profiles?.filter(profile => profile.labels.includes(Scope.NumbersSmaller1000))).toHaveLength(2);
    expect(normalizeSchemaChoices(schema, [], 'generator')[0]?.alternatives.every(({labels}) =>
        !labels.includes(Area.Exponentiation))).toBe(true);
});
