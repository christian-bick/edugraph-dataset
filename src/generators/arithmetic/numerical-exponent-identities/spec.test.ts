import {Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {normalizeSchemaChoices, resolveSchemaChoices} from '../../../lib/schema-choices.ts';
import {NumericalExponentIdentitiesGeneratorSchema as schema} from './spec.ts';

it('resolves the selected ontology labels to one supported witness', () => {
    expect(normalizeSchemaChoices(schema, [Scope.NegativeExponent], 'generator')[0]?.alternatives)
        .toEqual([expect.objectContaining({labels: expect.arrayContaining([
            Scope.NegativeExponent, Scope.NumbersWithNegatives, Scope.NumbersWithoutZero
        ])})]);
});

it.each([
    [[], 'zero', Scope.NumbersWithoutNegatives, Scope.NumbersWithZero],
    [[Scope.PositiveExponent, Scope.NegativeExponent], 'mixed', Scope.NumbersWithNegatives, Scope.NumbersWithoutZero]
] as const)('resolves %j with a single complete sign and zero witness', (targetLabels, expectedProfile, sign, zero) => {
    const alternatives = normalizeSchemaChoices(schema, targetLabels, 'generator')[0]!.alternatives;
    expect(alternatives).toHaveLength(1);
    expect(alternatives[0]!.labels).toEqual(expect.arrayContaining([sign, zero]));
    expect(resolveSchemaChoices(schema, targetLabels, {profile: alternatives[0]!.labels}).config.profile).toBe(expectedProfile);
});
