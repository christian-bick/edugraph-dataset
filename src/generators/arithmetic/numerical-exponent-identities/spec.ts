import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const signProfiles = [
    [[Scope.NumbersWithoutNegatives, Scope.NumbersWithZero], 'any'],
    [[Scope.PositiveExponent, Scope.NumbersWithoutNegatives, Scope.NumbersWithoutZero], 'positive'],
    [[Scope.NegativeExponent, Scope.NumbersWithNegatives, Scope.NumbersWithoutZero], 'negative']
] as const;

export const spec: GeneratorSpec = {
    generatorId: 'numerical-exponent-identities',
    generalLabels: [Area.ArithmeticExpression, Area.ExponentLaws, Scope.IntegerExponent, Scope.RationalNumbers]
};

export const NumericalExponentIdentitiesGeneratorSchema = {
    profile: [[...new Set(signProfiles.flatMap<string>(([labels]) => labels))],
        selectExactLabelSetMap(signProfiles), signProfiles.map(([labels]) => labels)]
} as const;
export type NumericalExponentIdentitiesGeneratorConfig = ConfigFromSchema<typeof NumericalExponentIdentitiesGeneratorSchema>;
