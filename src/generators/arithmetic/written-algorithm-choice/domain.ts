import type {WrittenAlgorithmChoiceProblem} from '../../../types/problems.ts';

export type WrittenChoiceOperands = readonly [number, number];

function integers(minimum: number, maximum: number): number[] {
    return Array.from({length: maximum - minimum + 1}, (_, index) => minimum + index);
}

function pairs(first: readonly number[], second: readonly number[]): readonly WrittenChoiceOperands[] {
    return first.flatMap(left => second.map(right => [left, right] as const));
}

/** The two native domains expose the operand distinction before a view asks which method to use. */
export const writtenAlgorithmChoiceDomains = {
    addition: {
        shortcut: pairs(integers(382741, 382749), [100000, 200000, 300000]),
        written: pairs(integers(386747, 386749), integers(127665, 127669))
    },
    subtraction: {
        shortcut: pairs(integers(582741, 582749), [100000, 200000, 300000]),
        written: pairs(integers(586747, 586749), integers(217582, 217586))
    },
    multiplication: {
        shortcut: pairs(integers(4211, 4219), [30, 40, 50]),
        written: pairs(integers(4321, 4329), [37, 48, 59])
    }
} as const satisfies Record<WrittenAlgorithmChoiceProblem['operation'], {
    shortcut: readonly WrittenChoiceOperands[];
    written: readonly WrittenChoiceOperands[];
}>;
