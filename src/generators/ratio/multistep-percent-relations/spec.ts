import {Area, Scope} from 'edugraph-ts';
import {selectWeightedLabelSetMap} from '../../../lib/weighted-profiles.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';
import {linkedAdjustments} from './numeric-domain.ts';

// Both comparison tasks present an explicit difference of two measurements.
const comparison = [Area.PercentageRateDetermination, Area.Subtraction, Scope.TwoOperands, Scope.SingleFrameOfReference];
const profiles = [
    // Keep each of the four linked adjustments and the simple-interest case equally likely.
    [[Area.PercentageRateApplication, Scope.MultipleFramesOfReference], 'linked-percent-adjustments', linkedAdjustments.length],
    [[Area.PercentageRateApplication, Scope.SingleFrameOfReference], 'simple-interest', 1],
    [comparison, 'percent-change', 1],
    [[...comparison, Area.AbsoluteNumberMagnitude], 'percent-error', 1]
] as const;
const choices = profiles.map(([labels]) => labels);
const resolveProfile = selectWeightedLabelSetMap(profiles, {
    restrictions: [{whenAll: [Area.PercentageRateDetermination], whenNone: [Area.AbsoluteNumberMagnitude],
        alternatives: [comparison]}]
});

export const spec: GeneratorSpec = {
    generatorId: 'multistep-percent-relations',
    generalLabels: [
        Area.ProportionalScaling, Scope.RationalNumbers, Scope.NumbersWithoutNegatives,
        Scope.NumbersWithoutZero, Scope.NumbersSmaller100, Scope.MultiStep
    ]
};

export const MultistepPercentRelationsGeneratorSchema = {
    profile: [[...new Set(choices.flat())], resolveProfile, choices]
} as const;

export type MultistepPercentRelationsGeneratorConfig = ConfigFromSchema<typeof MultistepPercentRelationsGeneratorSchema>;
