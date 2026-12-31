import type {ArithmeticOperation} from '../../../types/problems.ts';

type Frame = Readonly<{
    operation: ArithmeticOperation;
    operands: readonly [number, number];
    candidates: readonly [correct: number, lower: number, upper: number];
}>;

function additiveFrames(first: number, second: number): readonly [Frame, Frame] {
    const total = first + second;
    return [
        {operation: 'addition', operands: [first, second], candidates: [total, total - 1, total + 1]},
        {operation: 'subtraction', operands: [total, second], candidates: [first, first - 1, first + 1]}
    ];
}

function multiplicativeFrames(first: number, second: number): readonly [Frame, Frame] {
    const total = first * second;
    return [
        {operation: 'multiplication', operands: [first, second], candidates: [total, total - second, total + second]},
        {operation: 'division', operands: [total, second], candidates: [first, first - 1, first + 1]}
    ];
}

export const inverseCheckFrames = {
    additive: [26, 29, 34, 39].flatMap(first => [22, 27, 35, 38].map(second => additiveFrames(first, second))),
    multiplicative: [11, 12, 13, 14, 15].flatMap(first => [6, 7]
        .filter(second => (first + 1) * second <= 100).map(second => multiplicativeFrames(first, second)))
};
