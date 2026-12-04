import type {EquationJudgmentProblem} from '../problems.ts';
import {isRecord} from './values.ts';

export type ExactJudgmentRelation = Omit<EquationJudgmentProblem, 'claimedAnswer'>;

/** Neighbor used by the bounded false equality claim. */
export function adjacentFalseAnswer(data: ExactJudgmentRelation): number | undefined {
    const maximum = Math.max(data.num1, data.num2, data.answer);
    return [data.answer - 1, data.answer + 1]
        .find(value => value >= 0 && value <= maximum && value !== data.answer);
}

export function isCanonicalJudgment(value: unknown): value is EquationJudgmentProblem {
    if (!isRecord(value) || (value.operation !== 'addition' && value.operation !== 'subtraction')) return false;
    const {num1, num2, operation, answer, claimedAnswer} = value;
    if (!nonnegativeInteger(num1) || !nonnegativeInteger(num2) || !nonnegativeInteger(answer) || !nonnegativeInteger(claimedAnswer)) return false;
    const exact = operation === 'addition' ? num1 + num2 : num1 - num2;
    return answer === exact && (claimedAnswer === answer || claimedAnswer === adjacentFalseAnswer({num1, num2, operation, answer}));
}

function nonnegativeInteger(value: unknown): value is number {
    return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0;
}
