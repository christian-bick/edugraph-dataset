import {createCanonicalNumericRange, hasCanonicalRangeWitness} from '../../../lib/canonical-numeric-range.ts';
import type {ArithmeticOperation, ScaledArithmeticFactProblem} from '../../../types/problems.ts';

const operations = {
    addition: (left: number, right: number) => left + right,
    subtraction: (left: number, right: number) => left - right,
    multiplication: (left: number, right: number) => left * right,
    division: (left: number, right: number) => left / right
} satisfies Record<ArithmeticOperation, (left: number, right: number) => number>;

const basicPairs: Record<ArithmeticOperation, (left: number, right: number) => readonly [number, number]> = {
    addition: (left, right) => [left, right], subtraction: (left, right) => [left, right],
    multiplication: (left, right) => [right, left], division: (left, right) => [left * right, right]
};

const upper = createCanonicalNumericRange(1_000_000);

function buildTransferFrames(operation: ArithmeticOperation): ScaledArithmeticFactProblem[] {
    const calculate = operations[operation];
    const frames: ScaledArithmeticFactProblem[] = [];
    for (const shift of [4, 5]) {
        const leftShift = operation === 'multiplication' ? 0 : shift;
        const rightShift = operation === 'division' ? 0 : shift;
        for (const larger of [2, 3, 5, 6, 7, 11, 12, 14, 15, 16]) for (const smaller of [2, 3, 4]) {
            const operands = basicPairs[operation](larger, smaller);
            const result = calculate(...operands);
            const derivedOperands = [operands[0] * 10 ** leftShift, operands[1] * 10 ** rightShift] as const;
            const answer = calculate(...derivedOperands);
            // Both the given fact and the related calculation contribute to the tight upper band.
            if (result <= 0 || !hasCanonicalRangeWitness([...operands, result, ...derivedOperands, answer], upper)) continue;
            frames.push({strategy: 'scaled-fact-transfer', operation, knownFact: {operands, result},
                derivedOperands, answer, placeShifts: [leftShift, rightShift, shift]});
        }
    }
    return frames;
}

export const scaledFactDomains = {
    addition: buildTransferFrames('addition'), subtraction: buildTransferFrames('subtraction'),
    multiplication: buildTransferFrames('multiplication'), division: buildTransferFrames('division')
} as const satisfies Record<ArithmeticOperation, readonly ScaledArithmeticFactProblem[]>;
