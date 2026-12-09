import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelMap, selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const operands = [
    [[Area.OperationClosure], 'rational-closure'],
    [[Area.NumberOperationResultTypes, Scope.IrrationalNumbers], 'mixed-rationality']
] as const;
const operandChoices = operands.map(([labels]) => labels);
const operations = [[Area.Addition, 'sum'], [Area.Multiplication, 'product']] as const;

export const RealNumberOperationResultsGeneratorSchema = {
    operands: [operandChoices.flat(), selectExactLabelSetMap(operands), operandChoices],
    operation: [operations.map(([label]) => label), selectExactLabelMap(operations)]
} as const;
export type RealNumberOperationResultsGeneratorConfig = ConfigFromSchema<typeof RealNumberOperationResultsGeneratorSchema>;

export const spec: GeneratorSpec = {
    generatorId: 'real-number-operation-results',
    generalLabels: [Area.RationalNumberCharacterization, Scope.RationalNumbers]
};
