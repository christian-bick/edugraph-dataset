import type {FiniteEventWeightsProblem} from '../../../types/finite-event-weights.ts';

export const worksheetRow = (outcome: number) => outcome + 1;

export const eventWeightFormula = (problem: FiniteEventWeightsProblem) =>
    `=SUM(${problem.event.outcomeNumbers.map(number => `B${worksheetRow(number)}`).join(',')})`;

function weightIndex(reference: string, size: number): number | undefined {
    const match = /^B([1-9]\d*)$/.exec(reference);
    if (!match) return;
    const index = Number(match[1]) - 2;
    return index >= 0 && index < size ? index : undefined;
}

/** Evaluate only addresses from the worksheet's numeric probability column. */
export function evaluateEventWeightFormula(formula: string, problem: FiniteEventWeightsProblem): number | undefined {
    const normalized = formula.replace(/\s/g, '').toUpperCase();
    const sum = /^=SUM\(([^()]*)\)$/.exec(normalized);
    if (!sum && !normalized.startsWith('=')) return;
    const terms = sum ? sum[1]!.split(',') : normalized.slice(1).split('+');
    let value = 0;
    for (const term of terms) {
        const ends = term.split(':');
        if (ends.length > 2 || (!sum && ends.length !== 1)) return;
        const first = weightIndex(ends[0]!, problem.outcomes.length);
        const last = ends.length === 1 ? first : weightIndex(ends[1]!, problem.outcomes.length);
        if (first === undefined || last === undefined) return;
        const lower = Math.min(first, last), upper = Math.max(first, last);
        value += problem.outcomes.slice(lower, upper + 1).reduce((total, outcome) => total + outcome.weight, 0);
    }
    return value;
}
