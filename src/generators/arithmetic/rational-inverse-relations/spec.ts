import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const operations = [
    [[Area.Addition, Area.Subtraction], 'addition'],
    [[Area.Multiplication, Area.Division, Scope.FractionDividend, Scope.FractionDivisor], 'multiplication']
] as const;
const choices = operations.map(([labels]) => labels);

export const spec: GeneratorSpec = {
    generatorId: 'rational-inverse-relations',
    generalLabels: [Scope.ProperFractions, Scope.NumbersWithNegatives,
        Scope.NumbersWithoutZero, Scope.NumbersSmaller100, Scope.TwoOperands, Scope.Base10]
};

export const RationalInverseRelationsGeneratorSchema = {
    operation: [[...new Set(choices.flat())], selectExactLabelSetMap(operations), choices]
} as const;
export type RationalInverseRelationsGeneratorConfig = ConfigFromSchema<typeof RationalInverseRelationsGeneratorSchema>;
