import {Area, Scope} from 'edugraph-ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

export const spec: GeneratorSpec = {
    generatorId: 'prime-factorization',
    generalLabels: [Area.Factorization, Area.PrimeNumbers, Scope.IntegerNumbers, Scope.Base10,
        Scope.NumbersWithoutNegatives, Scope.NumbersWithoutZero, Scope.NumbersSmaller100]
};

export const PrimeFactorizationGeneratorSchema = {} as const;
export type PrimeFactorizationGeneratorConfig = ConfigFromSchema<typeof PrimeFactorizationGeneratorSchema>;
