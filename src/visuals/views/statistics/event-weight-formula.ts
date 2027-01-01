import type {FiniteEventWeightsProblem} from '../../../types/finite-event-weights.ts';

export const worksheetRow = (outcome: number) => outcome + 1;

export const eventWeightFormula = (problem: FiniteEventWeightsProblem) =>
    `=SUM(${problem.event.outcomeNumbers.map(number => `B${worksheetRow(number)}`).join(',')})`;
