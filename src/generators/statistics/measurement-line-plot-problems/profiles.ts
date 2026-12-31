import {Area, Scope} from 'edugraph-ts/generated';
import type {MeasurementLinePlotFractionProblem, MeasurementLinePlotFractionRelation} from '../../../types/problems.ts';
import {measurementLinePlotNumberLabels} from '../measurement-number-claims.ts';
import {measurementLinePlotOperationRelations} from '../measurement-operation-relations.ts';

type Denominator = MeasurementLinePlotFractionProblem['denominator'];
export type MeasurementLinePlotOperation = MeasurementLinePlotFractionRelation['operation'];
type FiveNumerators = [number, number, number, number, number];
export type MeasurementLinePlotCandidate = {readonly data: MeasurementLinePlotFractionProblem; readonly mass: number};
export type MeasurementLinePlotProfile = {readonly id: string; readonly denominator: Denominator; readonly operation: MeasurementLinePlotOperation};
export type MeasurementLinePlotProfileEntry = {readonly profile: MeasurementLinePlotProfile;
    readonly labels: readonly string[]; readonly mass: number; readonly candidates: readonly MeasurementLinePlotCandidate[]};

const operationLabels = {addition: Area.Addition, subtraction: Area.Subtraction,
    multiplication: Area.Multiplication, division: Area.Division} as const;
const denominators = [[2, Scope.HalfFractions], [4, Scope.QuarterFractions], [8, Scope.EighthFractions]] as const;

/** Exact ordered native choices before the independent uniform shuffle, with their original masses. */
export function measurementLinePlotNativeDomain(denominator: Denominator, operation: MeasurementLinePlotOperation): MeasurementLinePlotCandidate[] {
    const candidates: MeasurementLinePlotCandidate[] = [];
    const add = (observationNumerators: FiveNumerators, relation: MeasurementLinePlotFractionRelation, mass: number) =>
        candidates.push({data: {kind: 'beaker-liquid-line-plot', unit: 'cup', denominator, observationNumerators, relation}, mass});
    const d = denominator;
    if (operation === 'addition') {
        for (let least = d; least <= 3 * d - 2; least++) {
            for (let repeated = least + 2; repeated <= 3 * d; repeated++) for (let last = least + 2; last <= 3 * d; last++) {
                add([least, least + 1, repeated, repeated, last],
                    {operation, operandNumerators: [least, least + 1], resultNumerator: 2 * least + 1},
                    1 / ((2 * d - 1) * (3 * d - least - 1) ** 2));
            }
        }
    } else if (operation === 'subtraction') {
        for (let choice = 0; choice <= d - 2; choice++) {
            const fullest = d + 4 + 2 * choice;
            for (let repeated = d + 2; repeated < fullest; repeated++) {
                add([d, d + 1, repeated, repeated, fullest],
                    {operation, minuendNumerator: fullest, subtrahendNumerator: d + 1, resultNumerator: fullest - d - 1},
                    1 / ((d - 1) * (fullest - d - 2)));
            }
        }
    } else if (operation === 'multiplication') {
        for (let choice = 0; choice < d; choice++) {
            const mode = d + 1 + 2 * choice;
            for (let first = d; first <= 3 * d; first++) for (let second = d; second <= 3 * d; second++) {
                if (first === mode || second === mode || first === second) continue;
                add([mode, mode, mode, first, second],
                    {operation, operandNumerator: mode, frequency: 3, resultNumerator: 3 * mode},
                    1 / (d * 2 * d * (2 * d - 1)));
            }
        }
    } else if (operation === 'division') {
        const options: FiveNumerators[] = [];
        const visit = (values: number[], minimum: number): void => {
            if (values.length === 5) {
                const total = values.reduce((sum, value) => sum + value, 0);
                if (total % 5 !== 0 || total / 5 % 2 !== 1) return;
                const counts = new Map<number, number>();
                values.forEach(value => counts.set(value, (counts.get(value) ?? 0) + 1));
                const frequencies = [...counts.values()].sort((a, b) => b - a);
                if (counts.size >= 3 && frequencies[0]! >= 2 && frequencies[0]! <= 3
                    && frequencies[0]! > (frequencies[1] ?? 0)) options.push([...values] as FiveNumerators);
                return;
            }
            for (let value = minimum; value <= 3 * d; value++) {values.push(value); visit(values, value); values.pop();}
        };
        visit([], d);
        for (const values of options) {
            const totalNumerator = values.reduce((sum, value) => sum + value, 0);
            add(values, {operation, totalNumerator, recipientCount: 5, shareNumerator: totalNumerator / 5}, 1 / options.length);
        }
    } else throw new Error('Unsupported measurement operation.');
    return candidates;
}

const profiles: MeasurementLinePlotProfileEntry[] = [];
for (const [denominator, label] of denominators) for (const operation of Object.keys(operationLabels) as MeasurementLinePlotOperation[]) {
    const groups = new Map<string, {labels: string[]; candidates: MeasurementLinePlotCandidate[]}>();
    for (const candidate of measurementLinePlotNativeDomain(denominator, operation)) {
        const labels = [...new Set([operationLabels[operation], label, ...measurementLinePlotNumberLabels(candidate.data)])].sort();
        const key = labels.join('|');
        const group = groups.get(key);
        if (group) group.candidates.push(candidate);
        else groups.set(key, {labels, candidates: [candidate]});
    }
    for (const {labels, candidates} of groups.values()) profiles.push({
        profile: {id: `${denominator}-${operation}-${labels.map(label => label.slice(label.lastIndexOf('/') + 1)).join('-')}`,
            denominator, operation}, labels, candidates, mass: candidates.reduce((sum, candidate) => sum + candidate.mass, 0)
    });
}
export const measurementLinePlotProfiles: readonly MeasurementLinePlotProfileEntry[] = profiles;
export const numberChoices = profiles.map(entry => entry.labels);
export const profileLabels = [...new Set(numberChoices.flat())];

// Reduced observations can introduce other fraction labels. Keep the plot's original scale.
export const originalDenominators = denominators.map(([denominator, label]) => ({
    denominator, label, alternatives: profiles.filter(entry => entry.profile.denominator === denominator).map(entry => entry.labels)
}));
export const denominatorFor = (selected: string[]) => profiles.find(({labels}) =>
    labels.length === selected.length && labels.every(label => selected.includes(label)))?.profile.denominator;

export const choicesForRelation = (relation: string) => profiles
    .filter(({candidates}) => candidates.every(({data}) => measurementLinePlotOperationRelations(data).includes(relation)))
    .map(entry => entry.labels);
