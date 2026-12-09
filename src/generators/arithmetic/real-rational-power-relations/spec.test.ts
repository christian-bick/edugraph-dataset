import {Area, Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {normalizeSchemaChoices, resolveSchemaChoices} from '../../../lib/schema-choices.ts';
import {generateWithLabels} from '../../../lib/utils.ts';
import generator from './generator.ts';
import {powerProfiles} from './profiles.ts';
import {RealRationalPowerRelationsGeneratorSchema as schema, spec} from './spec.ts';

it.each([
    [[Area.Root, Scope.IntegerExponent], 'root-power'],
    [[Area.ArithmeticExpression], 'numeric-expression'],
    [[Area.AlgebraicExpression, Area.AlgebraicEquivalence], 'variable-expression']
] as const)('resolves %j to its mathematical relation', (profile, relation) => {
    const target = [...spec.generalLabels, ...profile];
    const choices = normalizeSchemaChoices(schema, target, 'generator')[0]!.alternatives;
    expect(choices.length).toBeGreaterThan(1);
    for (const choice of choices) {
        expect(choice.labels).toEqual(expect.arrayContaining([...profile]));
        const {config} = resolveSchemaChoices(schema, target, {profile: choice.labels});
        expect(powerProfiles[config.profile!]!.cases.every(candidate => candidate.relation === relation)).toBe(true);
    }
    const stub = generateWithLabels(generator, target, spec);
    expect(stub?.labels).toEqual(expect.arrayContaining([...profile]));
    expect(stub?.data.base.kind).toBe(relation === 'numeric-expression' ? 'number' : 'variable');
});

it('declares the shared exponent law, radical index and fractional exponent', () => {
    expect(spec.generalLabels).toEqual([Area.ExponentLaws, Area.RootIndex, Scope.FractionExponent, Scope.IntegerNumbers]);
});
