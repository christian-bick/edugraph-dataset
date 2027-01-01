import {contrastingRandomQuantities, type ContrastingRandomVariablesProblem} from '../contrasting-random-variables.ts';
import {isDenseArray, isRecord, isSafeInteger} from './values.ts';

export function isContrastingRandomVariablesProblem(value: unknown): value is ContrastingRandomVariablesProblem {
    if (!isRecord(value) || value.kind !== 'contrasting-random-variables') return false;
    const {quantity, firstPresetTenths, presetCount, recordedPresetOffsets} = value;
    return contrastingRandomQuantities.some(supported => supported === quantity) && isSafeInteger(firstPresetTenths) &&
        firstPresetTenths >= 10 && firstPresetTenths <= 89 && isSafeInteger(presetCount) && presetCount >= 4 && presetCount <= 7 &&
        isDenseArray(recordedPresetOffsets) && recordedPresetOffsets.length === 4 &&
        recordedPresetOffsets.every(value => isSafeInteger(value) && value >= 0 && value < presetCount) &&
        new Set(recordedPresetOffsets).size >= 3;
}

/** Half-open bins implement tie-up rounding. Each displayed value has one bin of width
 * one tenth inside the continuous model, so the recorded law is the same in both models. */
export function contrastingVariableValues(data: ContrastingRandomVariablesProblem) {
    const {firstPresetTenths, presetCount, recordedPresetOffsets} = data;
    const presetsTenths = Array.from({length: presetCount}, (_, index) => firstPresetTenths + index);
    const recordedTenths = recordedPresetOffsets.map(index => presetsTenths[index]!);
    const focusTenths = recordedTenths[0]!;
    const continuousLowerHundredths = 10 * firstPresetTenths - 5;
    const continuousUpperHundredths = 10 * (firstPresetTenths + presetCount) - 5;
    return {presetsTenths, recordedTenths, focusTenths, continuousLowerHundredths, continuousUpperHundredths,
        focusLowerHundredths: 10 * focusTenths - 5, focusUpperHundredths: 10 * focusTenths + 5};
}
