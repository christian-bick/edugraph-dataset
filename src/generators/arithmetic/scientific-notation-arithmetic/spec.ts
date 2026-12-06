import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const operations = [[Area.Addition, '+'], [Area.Subtraction, '−'], [Area.Multiplication, '×'], [Area.Division, '÷']] as const;

export const spec: GeneratorSpec = {
    generatorId: 'scientific-notation-arithmetic',
    generalLabels: [Scope.IntegerExponent, Scope.NumbersWithNegatives, Scope.NumbersWithoutZero]
};
export const ScientificNotationArithmeticGeneratorSchema = {
    operation: [operations.map(([label]) => label), selectExactLabelMap(operations)]
} as const;
export type ScientificNotationArithmeticGeneratorConfig = ConfigFromSchema<typeof ScientificNotationArithmeticGeneratorSchema>;
