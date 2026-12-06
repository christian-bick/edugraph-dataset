import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const application = [[Area.PercentageRateApplication], 'apply-rate'] as const;
const comparisons = [
    [[Area.PercentageRateDetermination, Area.Subtraction], 'percent-change'],
    [[Area.PercentageRateDetermination, Area.Subtraction, Area.AbsoluteNumberMagnitude], 'percent-error']
] as const;
// Both comparison tasks present an explicit difference of two measurements.
const annotatedComparisons = comparisons.map(([labels, profile]) => [[...labels, Scope.TwoOperands], profile] as const);
const profiles = [application, ...comparisons, ...annotatedComparisons] as const;
const choices = [application, ...annotatedComparisons].map(([labels]) => labels);

export const spec: GeneratorSpec = {
    generatorId: 'multistep-percent-relations',
    generalLabels: [
        Area.ProportionalScaling, Scope.RationalNumbers, Scope.NumbersWithoutNegatives,
        Scope.NumbersWithoutZero, Scope.NumbersSmaller100, Scope.MultiStep
    ]
};

export const MultistepPercentRelationsGeneratorSchema = {
    profile: [[...new Set(choices.flat())], selectExactLabelSetMap(profiles), choices]
} as const;

export type MultistepPercentRelationsGeneratorConfig = ConfigFromSchema<typeof MultistepPercentRelationsGeneratorSchema>;
