import {Area, Scope} from 'edugraph-ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

export const spec: GeneratorSpec = {
    generatorId: 'everyday-function-records',
    generalLabels: [
        Area.NumericFunction, Area.IndependentVariable, Area.DependentVariable, Area.OrderedCoordinatePair,
        Scope.IntegerNumbers, Scope.NumbersWithoutNegatives, Scope.NumbersWithoutZero, Scope.NumbersSmaller20
    ]
};

export const EverydayFunctionRecordsGeneratorSchema = {} as const;
export type EverydayFunctionRecordsGeneratorConfig = ConfigFromSchema<typeof EverydayFunctionRecordsGeneratorSchema>;
