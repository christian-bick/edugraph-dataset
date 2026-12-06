import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const domains = [
    [[Scope.IntegerNumbers, Scope.NumbersWithoutNegatives, Scope.NumbersWithZero, Scope.OperandCardinality,
        Scope.SingleDigitLargestOperand], 'zero'],
    [[Scope.IntegerNumbers, Scope.NumbersWithNegatives, Scope.NumbersWithoutZero, Scope.OperandCardinality,
        Scope.TwoDigitLargestOperand], 'negative-cube'],
    [[Scope.IntegerNumbers, Scope.NumbersWithoutNegatives, Scope.NumbersWithoutZero, Scope.OperandCardinality,
        Scope.TwoDigitLargestOperand], 'positive-power'],
    [[Area.EquationSolving, Area.SolutionSet, Scope.SingleVariable], 'rational-equations']
] as const;

export const spec: GeneratorSpec = {generatorId: 'elementary-radical-relations', generalLabels: [Area.Root, Area.RootIndex]};

export const ElementaryRadicalRelationsGeneratorSchema = {
    domain: [[...new Set(domains.flatMap<string>(([labels]) => labels))],
        selectExactLabelSetMap(domains), domains.map(([labels]) => labels)]
} as const;
export type ElementaryRadicalRelationsGeneratorConfig = ConfigFromSchema<typeof ElementaryRadicalRelationsGeneratorSchema>;
