import {Area, Scope} from 'edugraph-ts';
import {canonicalRangeProfiles} from '../../../lib/canonical-range-labels.ts';
import {hasCanonicalRangeWitness, type CanonicalNumericRange} from '../../../lib/canonical-numeric-range.ts';
import {exactResolver, withLabelChoices} from '../../../types/schema.ts';
import type {NumberArrayProblem} from '../../../types/problems.ts';

export const arrayOperations = [
    [Area.Addition, 'addition'], [Area.Multiplication, 'multiplication'],
    [Area.PartitiveDivision, 'partitive-division'], [Area.QuotativeDivision, 'quotative-division']
] as const;
export interface ArrayNumericProfile {
    readonly range: CanonicalNumericRange;
    readonly operandCount: 2 | 3 | 4 | 5;
    readonly smallestDigits: 1 | 2;
    readonly largestDigits: 1 | 2;
    readonly iterated: boolean;
    readonly division: boolean;
}

export function arrayQuantities(data: NumberArrayProblem): number[] {
    return data.operation === 'addition' ? [...data.addends, data.total]
        : [data.groupCount, data.groupSize, data.total, data.answer];
}

export function arrayCandidates(operation: NumberArrayProblem['operation'], profile: ArrayNumericProfile): NumberArrayProblem[] {
    if (!['addition', 'multiplication', 'partitive-division', 'quotative-division'].includes(operation)
        || ![2, 3, 4, 5].includes(profile.operandCount)) return [];
    if (profile.division !== (operation === 'partitive-division' || operation === 'quotative-division')) return [];
    if (operation !== 'addition' && profile.operandCount !== 2
        || profile.iterated && (operation !== 'addition' || profile.operandCount === 2)) return [];
    const binaryAddition = operation === 'addition' && profile.operandCount === 2;
    const candidates: NumberArrayProblem[] = [];
    for (let rows = operation === 'addition' ? profile.operandCount : 2;
        rows <= (operation === 'addition' ? profile.operandCount : 5); rows++) {
        for (let columns = 2; columns <= (binaryAddition ? 20 : 5); columns++) {
            const total = rows * columns;
            const answer = operation === 'partitive-division' ? columns
                : operation === 'quotative-division' ? rows : total;
            const data: NumberArrayProblem = {operation, rows, columns, groupCount: rows,
                groupSize: columns, total, answer, addends: Array.from({length: rows}, () => columns)};
            const operands = arrayOperands(data);
            if ((Math.min(...operands) < 10 ? 1 : 2) !== profile.smallestDigits
                || (Math.max(...operands) < 10 ? 1 : 2) !== profile.largestDigits
                || !hasCanonicalRangeWitness(arrayQuantities(data), profile.range)) continue;
            candidates.push(data);
        }
    }
    return candidates;
}

/** Fractions/notation do not add operands: this is the array's required arithmetic expression. */
export function arrayOperands(data: NumberArrayProblem): number[] {
    return data.operation === 'addition' ? data.addends
        : data.operation === 'multiplication' ? [data.groupCount, data.groupSize]
        : [data.total, data.operation === 'partitive-division' ? data.groupCount : data.groupSize];
}

export const arrayCountLabels = [Scope.TwoOperands, Scope.ThreeOperands, Scope.FourOperands, Scope.MultipleOperands] as const;
// Five addends exceed the last exact operand count.
export const arrayProfiles = canonicalRangeProfiles.filter(({range}) => range.max <= 100)
    .flatMap(({labels, range}) => ([2, 3, 4, 5] as const).flatMap(operandCount =>
        ([false, true] as const).flatMap(iterated =>
            ([[1, 1, false], [1, 2, false], [2, 2, false], [1, 1, true], [1, 2, true]] as const)
                .flatMap(([smallestDigits, largestDigits, division]) => {
                const profile: ArrayNumericProfile = {range, operandCount, iterated, smallestDigits, largestDigits, division};
                if (!arrayOperations.some(([, operation]) => arrayCandidates(operation, profile).length)) return [];
                return [{profile, labels: [...labels, arrayCountLabels[operandCount - 2],
                    smallestDigits === 1 ? Scope.SingleDigitSmallestOperand : Scope.TwoDigitSmallestOperand,
                    largestDigits === 1 ? Scope.SingleDigitLargestOperand : Scope.TwoDigitLargestOperand,
                    ...(division ? [Scope.IntegerDividend, Scope.IntegerDivisor, Scope.SingleDigitDivisor,
                        largestDigits === 1 ? Scope.SingleDigitDividend : Scope.TwoDigitDividend] : []),
                    ...(iterated ? [Area.IteratedOperation] : [])]}];
            }))));
export const arrayProfileChoices = arrayProfiles.map(({labels}) => labels);
export const arrayProfileLabels = [...new Set(arrayProfileChoices.flat())];

export function arrayProfileFromSelection(selected: (label: string) => boolean): ArrayNumericProfile | undefined {
    const labels = arrayProfileLabels.filter(selected);
    return arrayProfiles.find(candidate => candidate.labels.length === labels.length
        && candidate.labels.every(selected))?.profile;
}

/** Context-free fallback validation is finite; resolved operation/arity then prove feasibility. */
export const resolveArrayProfile = withLabelChoices(exactResolver((labels: string[]) => {
    const profile = arrayProfileFromSelection(label => labels.includes(label));
    if (!profile) return undefined;
    const operations = arrayOperations.filter(([label]) => labels.includes(label));
    if (operations.length === 0) return profile;
    return operations.length === 1 && arrayCandidates(operations[0][1], profile).length
        ? profile : undefined;
}), {kind: 'alternatives', relation: 'capability', alternatives: arrayProfileChoices,
    contextLabels: arrayOperations.map(([label]) => label), resolvedContext: true});
