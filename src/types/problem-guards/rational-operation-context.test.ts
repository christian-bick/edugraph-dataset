import {describe, expect, it} from 'vitest';
import type {RationalOperationContextProblem} from '../problems.ts';
import {isRationalOperationContextProblem} from './rational-operation-context.ts';

const q = (numerator: number, denominator = 1) => ({numerator, denominator});
const addition = {
    kind: 'rational-operation-context', operation: 'addition',
    context: {kind: 'balance', reference: 'settled-balance', unit: 'dollars'},
    start: q(-5, 2), change: q(3, 4), end: q(-7, 4)
} as const satisfies RationalOperationContextProblem;
const rate = {
    kind: 'rational-operation-context', operation: 'division',
    context: {kind: 'temperature', reference: 'celsius-zero', unit: 'degrees-celsius'},
    rate: q(-3, 4), elapsedHours: q(5, 2), change: q(-15, 8)
} as const satisfies RationalOperationContextProblem;

describe('rational operation context guard', () => {
    it('requires an exact signed sum and a valid reference unit', () => {
        expect(isRationalOperationContextProblem(addition)).toBe(true);
        expect(isRationalOperationContextProblem({...addition, end: q(-3, 4)})).toBe(false);
        expect(isRationalOperationContextProblem({...addition, context: {...addition.context, unit: 'meters'}})).toBe(false);
        expect(isRationalOperationContextProblem({...addition, change: q(0)})).toBe(false);
    });

    it('checks one exact rate relation for both operations and requires positive duration', () => {
        expect(isRationalOperationContextProblem(rate)).toBe(true);
        expect(isRationalOperationContextProblem({...rate, operation: 'multiplication'})).toBe(true);
        expect(isRationalOperationContextProblem({...rate, change: q(15, 8)})).toBe(false);
        expect(isRationalOperationContextProblem({...rate, elapsedHours: q(-5, 2)})).toBe(false);
        expect(isRationalOperationContextProblem({...rate, context: addition.context})).toBe(false);
    });
});
