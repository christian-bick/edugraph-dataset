import {Area, Scope} from 'edugraph-ts';
import {registerStaticResolver} from '../../../lib/static-resolvers.ts';
import {exactResolver, withLabelChoices} from '../../../types/schema.ts';
import {originalOperandFlags, originalOperandLabels} from './operand-domain.ts';
import {hasNativePairs, operandProfile} from './pair-domain.ts';
import {placeValueRangeLabels, placeValueUpperBounds} from './range-profile.ts';
import type {PlaceValueArithmeticGeneratorConfig} from './spec.ts';
import {primaryWidthFromLabels, primaryWidthLabels} from './width-profile.ts';

export const operationLabels = [Area.AdditionPlaceValuePartitioning, Area.SubtractionPlaceValuePartitioning,
    Area.Addition, Area.Subtraction];
const fullAddition = [Area.Addition, Area.AdditionPlaceValuePartitioning];
const fullSubtraction = [Area.Subtraction, Area.SubtractionPlaceValuePartitioning];
export const operationChoices = [fullAddition, [Area.Subtraction], fullSubtraction];

/** Full partial-equation mathematics versus positive whole-tens subtraction. */
export function placeValueOperation(selected: (label: string) => boolean) {
    const addition = selected(Area.Addition) || selected(Area.AdditionPlaceValuePartitioning);
    const subtraction = selected(Area.Subtraction) || selected(Area.SubtractionPlaceValuePartitioning);
    if (addition && subtraction) return undefined;
    if (addition) return Area.Addition;
    if (selected(Area.SubtractionPlaceValuePartitioning)) {
        return selected(Scope.MultiplesOf10) && !selected(Scope.NumbersWithZero) ? undefined : Area.Subtraction;
    }
    return subtraction && !selected(Scope.NumbersWithZero) ? Area.Subtraction : undefined;
}
export const resolveOperation = registerStaticResolver(withLabelChoices(exactResolver((labels: string[]) => {
    const selected = (label: string) => labels.includes(label);
    const operation = placeValueOperation(selected);
    if (operation || operationLabels.some(selected)) return operation;
    const flags = originalOperandFlags(selected);
    return flags.requireTwoDigitLargest ? Area.Addition : selected(Scope.MultiplesOf10) ? Area.Subtraction : undefined;
}), {kind: 'alternatives', alternatives: operationChoices, relation: 'capability',
    contextLabels: [...originalOperandLabels, Scope.NumbersWithZero],
    defaults: [
        {whenAll: [Scope.MultiplesOf10, Scope.TwoDigitLargestOperand], labels: fullAddition},
        {whenAll: [Scope.MultiplesOf10, Scope.NumbersWithZero], labels: fullSubtraction},
        {whenAll: [Scope.MultiplesOf10], whenNone: [Scope.NumbersWithZero], labels: [Area.Subtraction]}
    ]}));

// No unconditional absent default: a broad request retains both truthful native subsets.
export const resolveMultipleOf10Presence = registerStaticResolver(withLabelChoices(exactResolver(
    (labels: string[]) => labels.includes(Scope.MultiplesOf10)
), {kind: 'alternatives', alternatives: [[], [Scope.MultiplesOf10]]}));

type Selected = (label: string) => boolean;

/** The target constrains the original operands. Completed labels describe the selected pair. */
export function admitsNativePair(selected: Selected, requested: Selected) {
    const operation = placeValueOperation(selected);
    const width = primaryWidthFromLabels(primaryWidthLabels.filter(selected));
    const uppers = placeValueRangeLabels.filter(selected);
    const presence = selected(Scope.NumbersWithZero);
    if (!operation || !width || uppers.length !== 1 || presence === selected(Scope.NumbersWithoutZero)) return false;
    // Addition and full subtraction require both the operation and partitioning labels.
    if (operation === Area.Addition && !fullAddition.every(selected)) return false;
    const regrouping = selected(Area.IntegerRegrouping);
    const config: PlaceValueArithmeticGeneratorConfig = {
        operation, requireRegrouping: regrouping,
        ...originalOperandFlags(requested),
        requireMultipleOf10: requested(Scope.MultiplesOf10),
        multipleOf10Presence: selected(Scope.MultiplesOf10),
        requireZero: requested(Scope.NumbersWithZero) && operation !== Area.Addition && !regrouping,
        largestOperandProfile: width, coefficientPresence: presence,
        range: {min: 0, max: placeValueUpperBounds[placeValueRangeLabels.indexOf(uppers[0]!)]!}
    };
    const domain = operandProfile(config);
    if (!domain) return false;
    if (operation === Area.Addition && domain === 'multiples-of-ten') return false;
    if (operation !== Area.Addition && domain !== 'general' && domain !== 'multiples-of-ten') return false;
    if (operation === Area.Subtraction) {
        const full = domain === 'general' || config.requireZero;
        if (full ? !fullSubtraction.every(selected) : selected(Area.SubtractionPlaceValuePartitioning)) return false;
    }
    return hasNativePairs(config);
}
