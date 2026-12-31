import {Area, Scope} from 'edugraph-ts';
import {selectWeightedLabelSetMap} from '../../../lib/weighted-profiles.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';
import {targetLabelRule} from '../../compatibility-rules.ts';
import * as profiles from './profiles.ts';

export const {originalFractionArithmeticRange, FractionArithmeticNativeSchema, fractionArithmeticProfiles} = profiles;
export type FractionArithmeticTaskConfig = profiles.FractionArithmeticTaskConfig;

const {fractionArithmeticTaskLabels, rangeLabels} = profiles;

const operandRelations = [Scope.CommonDenominator, Scope.CommonNumerator, Scope.UnlikeDenominators];
const requireFractionContext = targetLabelRule('fraction-arithmetic-original-operands',
    [Scope.IntegerNumbers, Scope.ThreeOperands, ...fractionArithmeticTaskLabels, ...operandRelations],
    selected => !(selected(Scope.IntegerNumbers) || selected(Scope.ThreeOperands))
        || fractionArithmeticTaskLabels.some(label => label !== Scope.IntegerNumbers && selected(label)));

export const spec: GeneratorSpec = {
    generatorId: 'fraction-arithmetic',
    generalLabels: [Scope.NumbersWithoutNegatives, Scope.NumbersWithoutZero, Scope.TwoOperands],
    compatibility: [requireFractionContext]
};

const choices = fractionArithmeticProfiles.map(({labels}) => labels);
const requireLabel = (label: string) => ({
    whenAll: [label], alternatives: choices.filter(labels => labels.includes(label))
});

// Original operands determine the task. The result can add other number labels.
const restrictions = [
    ...operandRelations.map(requireLabel),
    {whenAll: [Area.Addition, Area.Multiplication, Scope.TenthFractions],
        alternatives: profiles.tenthsHundredthsAddition},
    ...rangeLabels.map(requireLabel),

    {whenAll: [Scope.FractionNumbers], whenNone: [Scope.UnlikeDenominators, Scope.MixedNumbers],
        alternatives: profiles.commonFractionOperations},
    {whenAll: [Scope.FractionNumbers, Scope.UnlikeDenominators], whenNone: [Scope.MixedNumbers],
        alternatives: profiles.unlikeFractionOperations},
    {whenAll: [Scope.FractionNumbers, Scope.UnlikeDenominators, Scope.ProperFractions], whenNone: [Scope.MixedNumbers],
        alternatives: profiles.properFractionTasks},
    {whenAll: [Scope.FractionNumbers, Scope.UnlikeDenominators, Scope.ImproperFractions], whenNone: [Scope.MixedNumbers],
        alternatives: profiles.improperFractionTasks},
    {whenAll: [Scope.MixedNumbers, Scope.UnlikeDenominators],
        alternatives: profiles.unlikeMixedOperations},

    {whenAll: [Area.IteratedOperation, Scope.UnitFractions],
        alternatives: profiles.unitFractionMultiples},
    {whenAll: [Area.IteratedOperation, Scope.ProperFractions], whenNone: [Scope.UnitFractions, Scope.ImproperFractions],
        alternatives: profiles.properFractionProducts},
    {whenAll: [Area.IteratedOperation, Scope.ImproperFractions], whenNone: [Scope.UnitFractions],
        alternatives: profiles.improperFractionProducts},

    {whenAll: [Scope.MixedNumbers, Scope.CommonDenominator], whenNone: [Scope.ImproperFractions],
        alternatives: profiles.commonMixedOperations},
    {whenAll: [Scope.ProperFractions, Scope.CommonDenominator],
        whenNone: [Scope.FractionNumbers, Scope.MixedNumbers, Scope.TenthFractions],
        alternatives: profiles.properFractionDecompositions},
    {whenAll: [Scope.ImproperFractions, Scope.MixedNumbers, Scope.CommonDenominator],
        alternatives: profiles.mixedNumberDecompositions}
];

const mappings = fractionArithmeticProfiles.map(({labels, value, mass}) => [labels, value, mass] as const);
export const FractionArithmeticGeneratorSchema = {
    numberProfile: [[...new Set(choices.flat())], selectWeightedLabelSetMap(mappings, {restrictions}), choices]
} as const;

type NativeConfig = ConfigFromSchema<typeof FractionArithmeticNativeSchema>;
export type FractionArithmeticGeneratorConfig = NativeConfig & ConfigFromSchema<typeof FractionArithmeticGeneratorSchema>;
