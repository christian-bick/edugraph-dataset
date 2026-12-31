import {Area, Scope} from 'edugraph-ts';
import {selectWeightedLabelSetMap} from '../../../lib/weighted-profiles.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const perfectPowerDomains = [
    [[Scope.IntegerNumbers, Scope.NumbersWithoutNegatives, Scope.NumbersWithZero, Scope.SingleOperand,
        Scope.SingleDigitSmallestOperand, Scope.SingleDigitLargestOperand, Scope.NumbersSmaller5], 'zero', 1],
    [[Scope.IntegerNumbers, Scope.NumbersWithNegatives, Scope.NumbersWithoutZero, Scope.SingleOperand,
        Scope.TwoDigitSmallestOperand, Scope.TwoDigitLargestOperand, Scope.NumbersSmaller100], 'negative-cube', 1],
    [[Scope.IntegerNumbers, Scope.NumbersWithoutNegatives, Scope.NumbersWithoutZero, Scope.SingleOperand,
        Scope.TwoDigitSmallestOperand, Scope.TwoDigitLargestOperand, Scope.NumbersSmaller20], 'small-square', 1 / 12],
    [[Scope.IntegerNumbers, Scope.NumbersWithoutNegatives, Scope.NumbersWithoutZero, Scope.SingleOperand,
        Scope.TwoDigitSmallestOperand, Scope.TwoDigitLargestOperand, Scope.NumbersSmaller100], 'positive-power', 11 / 12]
] as const;
const legacyDomains = [
    ...perfectPowerDomains,
    [[Area.EquationSolving, Area.SolutionSet, Scope.SingleVariable], 'rational-equations', 1]
] as const;
const definingPowerDomains = [
    ...perfectPowerDomains.map(([labels, domain, weight]) => [[Area.Exponentiation, ...labels], domain, weight] as const),
    [[Area.Exponentiation, Scope.IntegerNumbers, Scope.NumbersWithoutNegatives, Scope.NumbersWithoutZero, Scope.SingleOperand,
        Scope.ThreeDigitSmallestOperand, Scope.ThreeDigitLargestOperand, Scope.NumbersSmaller1000], 'large-positive-power', 1],
    [[Area.Exponentiation, Scope.IntegerNumbers, Scope.NumbersWithNegatives, Scope.NumbersWithoutZero, Scope.SingleOperand,
        Scope.ThreeDigitSmallestOperand, Scope.ThreeDigitLargestOperand, Scope.NumbersSmaller1000], 'large-negative-cube', 1]
] as const;
const domains = [...legacyDomains, ...definingPowerDomains] as const;
const resolveDomain = selectWeightedLabelSetMap(domains, {restrictions: [
    {whenNone: [Area.Exponentiation], alternatives: legacyDomains.map(([labels]) => labels)},
    {whenAll: [Area.Exponentiation], alternatives: definingPowerDomains.map(([labels]) => labels)}
]});

export const spec: GeneratorSpec = {generatorId: 'elementary-radical-relations', generalLabels: [Area.Root, Area.RootIndex]};

export const ElementaryRadicalRelationsGeneratorSchema = {
    domain: [[...new Set(domains.flatMap<string>(([labels]) => labels))],
        resolveDomain, domains.map(([labels]) => labels)]
} as const;
export type ElementaryRadicalRelationsGeneratorConfig = ConfigFromSchema<typeof ElementaryRadicalRelationsGeneratorSchema>;
