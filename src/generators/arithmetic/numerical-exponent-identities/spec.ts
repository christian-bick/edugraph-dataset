import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import {withLabelChoices, type ConfigFromSchema} from '../../../types/schema.ts';

const zero = [Scope.NumbersWithoutNegatives, Scope.NumbersWithZero] as const;
const positive = [Scope.PositiveExponent, Scope.NumbersWithoutNegatives, Scope.NumbersWithoutZero] as const;
const negative = [Scope.NegativeExponent, Scope.NumbersWithNegatives, Scope.NumbersWithoutZero] as const;
const mixed = [Scope.PositiveExponent, Scope.NegativeExponent, Scope.NumbersWithNegatives, Scope.NumbersWithoutZero] as const;
const signProfiles = [
    [zero, 'zero'],
    [positive, 'positive'],
    [negative, 'negative'],
    [mixed, 'mixed']
] as const;
const alternatives = signProfiles.map(([labels]) => labels);
const resolver = withLabelChoices(selectExactLabelSetMap(signProfiles), {
    kind: 'alternatives',
    alternatives,
    defaults: [{labels: zero}],
    restrictions: [
        {whenAll: [Scope.PositiveExponent], whenNone: [Scope.NegativeExponent], alternatives: [positive]},
        {whenAll: [Scope.NegativeExponent], whenNone: [Scope.PositiveExponent], alternatives: [negative]},
        {whenAll: [Scope.PositiveExponent, Scope.NegativeExponent], alternatives: [mixed]}
    ]
});

export const spec: GeneratorSpec = {
    generatorId: 'numerical-exponent-identities',
    generalLabels: [Area.ArithmeticExpression, Area.ExponentLaws, Scope.IntegerExponent, Scope.RationalNumbers]
};

export const NumericalExponentIdentitiesGeneratorSchema = {
    profile: [[...new Set(signProfiles.flatMap<string>(([labels]) => labels))],
        resolver, alternatives]
} as const;
export type NumericalExponentIdentitiesGeneratorConfig = ConfigFromSchema<typeof NumericalExponentIdentitiesGeneratorSchema>;
