import {createCanonicalNumericRange, type CanonicalNumericRange} from '../../../lib/canonical-numeric-range.ts';
import {getRandomState} from '../../../lib/random.ts';
import {divisionNumberProfiles, type DivisionNumberProfile} from './number-profiles.ts';
import {divisionRangeRows} from './numeric-domain.ts';
import type {DivisionGroupCountProfile, DivisionOperandProfile, WeightedDivisionOperands} from './operand-profiles.ts';

type Selection = {numberProfile: DivisionNumberProfile; draw: number};
const rowSelections = new Map<boolean, Map<WeightedDivisionOperands, Selection>>([[false, new Map()], [true, new Map()]]);
for (const {value} of divisionNumberProfiles) {
    const rows = divisionRangeRows(value.operandProfile, value.groupCountProfile, value.range);
    const mass = value.candidateIndices.reduce((sum, index) => sum + rows[index]!.weight, 0);
    let before = 0;
    for (const index of value.candidateIndices) {
        const row = rows[index]!;
        rowSelections.get(value.withMultiplication)!.set(row, {numberProfile: value, draw: (before + row.weight / 2) / mass});
        before += row.weight;
    }
}

/** Reproduce an exact native operand pair within its complete weighted label profile. */
export function divisionFixtureRow(row: WeightedDivisionOperands, withMultiplication = false): Selection {
    return rowSelections.get(withMultiplication)!.get(row)!;
}

const profilesBySelection = new Map(divisionNumberProfiles.map(({labels, value}) => [JSON.stringify(labels), value]));

/** Exercise plan replay and projection once per operand, complete-group and range binding. */
export function divisionBindingSelections<T extends {choices: readonly {field: string; alternativeId: string}[]}>(selections: readonly T[]): T[] {
    const bindings = new Map<string, T>();
    for (const selection of selections) {
        const chosen = selection.choices.find(choice => choice.field === 'numberProfile')!;
        const value = profilesBySelection.get(chosen.alternativeId)!;
        const key = JSON.stringify([value.operandProfile, value.groupCountProfile, value.range.max, value.withMultiplication]);
        if (!bindings.has(key)) bindings.set(key, selection);
    }
    return [...bindings.values()];
}

/** Choose a valid numerical fixture before exercising the representation or optional witnesses. */
export function divisionFixtureSelection(operandProfile: DivisionOperandProfile, group: DivisionGroupCountProfile,
    withMultiplication: boolean, range?: CanonicalNumericRange) {
    const state = getRandomState();
    const ranges = range ? [range] : [5, 10, 20, 100].map(upper => createCanonicalNumericRange(upper))
        .filter(candidate => divisionRangeRows(operandProfile, group, candidate).length);
    const rows = divisionRangeRows(operandProfile, group, ranges[Math.floor(state / 7) % ranges.length]!);
    return divisionFixtureRow(rows[state % rows.length]!, withMultiplication);
}

export function divisionFixtureConfig(operandProfile: DivisionOperandProfile, group: DivisionGroupCountProfile,
    withEquation: boolean, withMultiplication: boolean, range?: CanonicalNumericRange) {
    const {numberProfile} = divisionFixtureSelection(operandProfile, group, withMultiplication, range);
    return {numberProfile, withEquation};
}
