import {Area, Scope} from 'edugraph-ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

export const spec: GeneratorSpec = {
    generatorId: 'equal-value-expressions',
    generalLabels: [
        Area.ArithmeticExpression, Area.NumericEquality, Scope.Base10, Scope.IntegerNumbers,
        Scope.NumbersWithoutNegatives, Scope.NumbersWithoutZero, Scope.NumbersSmaller100
    ]
};

export const EqualValueExpressionsGeneratorSchema = {} as const;
export type EqualValueExpressionsGeneratorConfig = ConfigFromSchema<typeof EqualValueExpressionsGeneratorSchema>;
