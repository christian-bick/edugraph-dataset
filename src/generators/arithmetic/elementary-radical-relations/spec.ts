import {Area, Scope} from 'edugraph-ts';
import {selectWeightedLabelSetMap} from '../../../lib/weighted-profiles.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const domains = [
    [[Scope.IntegerNumbers, Scope.NumbersWithoutNegatives, Scope.NumbersWithZero, Scope.SingleOperand,
        Scope.SingleDigitSmallestOperand, Scope.SingleDigitLargestOperand, Scope.NumbersSmaller5], 'zero', 1],
    [[Scope.IntegerNumbers, Scope.NumbersWithNegatives, Scope.NumbersWithoutZero, Scope.SingleOperand,
        Scope.TwoDigitSmallestOperand, Scope.TwoDigitLargestOperand, Scope.NumbersSmaller100], 'negative-cube', 1],
    [[Scope.IntegerNumbers, Scope.NumbersWithoutNegatives, Scope.NumbersWithoutZero, Scope.SingleOperand,
        Scope.TwoDigitSmallestOperand, Scope.TwoDigitLargestOperand, Scope.NumbersSmaller20], 'small-square', 1 / 12],
    [[Scope.IntegerNumbers, Scope.NumbersWithoutNegatives, Scope.NumbersWithoutZero, Scope.SingleOperand,
        Scope.TwoDigitSmallestOperand, Scope.TwoDigitLargestOperand, Scope.NumbersSmaller100], 'positive-power', 11 / 12],
    [[Area.EquationSolving, Area.SolutionSet, Scope.SingleVariable], 'rational-equations', 1]
] as const;

export const spec: GeneratorSpec = {generatorId: 'elementary-radical-relations', generalLabels: [Area.Root, Area.RootIndex]};

export const ElementaryRadicalRelationsGeneratorSchema = {
    domain: [[...new Set(domains.flatMap<string>(([labels]) => labels))],
        selectWeightedLabelSetMap(domains), domains.map(([labels]) => labels)]
} as const;
export type ElementaryRadicalRelationsGeneratorConfig = ConfigFromSchema<typeof ElementaryRadicalRelationsGeneratorSchema>;
