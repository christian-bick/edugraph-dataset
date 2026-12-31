import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const operations = [
    [[Area.Addition], 'addition'],
    [[Area.Subtraction], 'subtraction'],
    [[Area.Multiplication], 'multiplication'],
    [[Area.Division, Scope.FractionDividend, Scope.FractionDivisor], 'division']
] as const;
const choices = operations.map(([labels]) => labels);

export const spec: GeneratorSpec = {
    generatorId: 'rational-partial-calculations',
    generalLabels: [Area.ArithmeticEvaluation, Scope.RationalNumbers, Scope.MultiStep, Scope.TwoOperands,
        Scope.NumbersWithNegatives, Scope.NumbersWithoutZero, Scope.NumbersSmaller5]
};

export const RationalPartialCalculationsGeneratorSchema = {
    operation: [choices.flat(), selectExactLabelSetMap(operations), choices]
} as const;

export type RationalPartialCalculationsGeneratorConfig = ConfigFromSchema<typeof RationalPartialCalculationsGeneratorSchema>;
