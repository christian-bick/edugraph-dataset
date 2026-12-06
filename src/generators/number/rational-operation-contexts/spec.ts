import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const operations = [
    [Area.Addition, 'addition'],
    [Area.Multiplication, 'multiplication'],
    [Area.Division, 'division']
] as const;

export const spec: GeneratorSpec = {
    generatorId: 'rational-operation-contexts',
    generalLabels: [
        Scope.RationalNumbers, Scope.NumbersWithNegatives, Scope.NumbersWithoutZero,
        Scope.NumbersSmaller5, Scope.TwoOperands
    ]
};

export const RationalOperationContextsGeneratorSchema = {
    operation: [operations.map(([label]) => label), selectExactLabelMap(operations)]
} as const;
export type RationalOperationContextsGeneratorConfig = ConfigFromSchema<typeof RationalOperationContextsGeneratorSchema>;
