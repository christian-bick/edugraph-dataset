import {Area, Scope} from 'edugraph-ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

export const spec: GeneratorSpec = {
    generatorId: 'finite-choice-products',
    generalLabels: [
        Area.ExhaustiveEnumeration, Area.FiniteSetCardinality,
        Scope.Base10, Scope.IntegerNumbers, Scope.NumbersSmaller10, Scope.NumbersWithoutNegatives, Scope.NumbersWithoutZero
    ]
};

export const FiniteChoiceProductsGeneratorSchema = {} as const;
export type FiniteChoiceProductsGeneratorConfig = ConfigFromSchema<typeof FiniteChoiceProductsGeneratorSchema>;
