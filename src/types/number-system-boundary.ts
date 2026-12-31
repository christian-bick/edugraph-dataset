import type {DefinedIntegerQuotient} from './problems.ts';

/** A choice interval and one exact witness that leaves the original number system. */
export type NumberSystemBoundaryProblem = Readonly<{
    kind: 'number-system-boundary';
    operandRange: readonly [number, number];
}> & (
    | Readonly<{operation: 'subtraction'; minuend: number; subtrahend: number; difference: number}>
    | Readonly<{operation: 'division'; quotient: DefinedIntegerQuotient}>
);
