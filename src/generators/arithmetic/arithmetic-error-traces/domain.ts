import type {ArithmeticErrorRepairProblem, ArithmeticOperation, ArithmeticTraceDefect, ArithmeticTraceLine} from '../../../types/problems.ts';
import {arithmeticTraceResult} from '../../../types/problem-guards/arithmetic-error-trace.ts';

type OperandPair = ArithmeticTraceLine['operands'];

function trace(
    operation: ArithmeticOperation, defect: ArithmeticTraceDefect,
    [original, validRewrite, flawedRewrite, correctedRewrite, verification]: readonly [OperandPair, OperandPair, OperandPair, OperandPair, OperandPair]
): ArithmeticErrorRepairProblem {
    const line = (operands: OperandPair): ArithmeticTraceLine => ({operands, result: arithmeticTraceResult(operation, operands)});
    return {
        kind: 'arithmetic-error-trace', operation, defect,
        original: line(original), validRewrite: line(validRewrite), flawedRewrite: line(flawedRewrite),
        correctedRewrite: line(correctedRewrite), verification: line(verification)
    };
}

function range(minimum: number, maximum: number): number[] {
    return Array.from({length: maximum - minimum + 1}, (_, index) => minimum + index);
}

const addition = range(55, 79).flatMap(first => range(55, 79)
    .filter(second => first + second > 120)
    .map(second => trace('addition', 'uncompensated-addend-increase', [
        [first, second], [first + 2, second - 2], [first + 3, second - 2], [first + 3, second - 3], [first - 4, second + 4]
    ])));

const subtraction = range(65, 82).flatMap(first => range(30, 45)
    .filter(second => first - second > 20)
    .map(second => trace('subtraction', 'unmatched-minuend-increase', [
        [first, second], [first + 4, second + 4], [first + 5, second + 4], [first + 5, second + 5], [first + 10, second + 10]
    ])));

const multiplication = range(12, 24).map(factor => trace('multiplication', 'incorrect-halving-of-factor', [
    [factor, 8], [2 * factor, 4], [4 * factor, 3], [4 * factor, 2], [8, factor]
]));

const division = ([4, 8] as const).flatMap(divisor => {
    // The mistaken quotient is still exact, so its value follows from the bad rewrite.
    const quotients = divisor === 4 ? range(12, 24).filter(quotient => quotient % 2 === 0) : range(10, 12);
    const flawedDivisor = divisor === 4 ? 2 : 1;
    return quotients.map(quotient => trace('division', 'incorrect-halving-of-divisor', [
        [divisor * quotient, divisor], [divisor * quotient / 2, divisor / 2],
        [divisor * quotient / 4, flawedDivisor], [divisor * quotient / 4, divisor / 4], [3 * quotient, 3]
    ]));
});

const domains = new Map<ArithmeticOperation, readonly ArithmeticErrorRepairProblem[]>([
    ['addition', addition], ['subtraction', subtraction], ['multiplication', multiplication], ['division', division]
]);

export function arithmeticErrorTraceDomain(operation: ArithmeticOperation): readonly ArithmeticErrorRepairProblem[] | undefined {
    return domains.get(operation);
}
