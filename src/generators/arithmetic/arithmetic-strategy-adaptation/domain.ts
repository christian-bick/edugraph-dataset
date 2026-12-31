import type {ArithmeticAdaptiveStrategyKind, ArithmeticOperation} from '../../../types/problems.ts';

type Operands = readonly [number, number];
type Adaptation = readonly [strategy: ArithmeticAdaptiveStrategyKind, operands: readonly Operands[]];

function pairs(first: readonly number[], second: readonly number[]): Operands[] {
    return first.flatMap(left => second.map(right => [left, right] as const));
}

const addition = [
    ['complete-ten', pairs([27, 28, 37, 38], [26, 35, 46, 54])],
    ['add-by-compensation', pairs([23, 34, 46, 49], [28, 39, 46, 49])]
] as const;

const subtraction = [
    ['subtract-by-counting-up', pairs([64, 67, 74, 77], [38, 39, 48, 49])],
    ['subtract-by-equal-adjustment', pairs([55, 66, 76, 86], [27, 38, 47, 58]).filter(([left, right]) => left > right)]
] as const;

const multiplication = [
    ['multiply-by-distribution', pairs([22, 23, 24, 31, 32, 33, 34], [5, 6, 7]).filter(([left, right]) => left * right > 120)],
    ['multiply-by-doubling-and-halving', pairs([15, 25, 35, 45], [4, 6, 8]).filter(([left, right]) => left * right > 120)]
] as const;

const division = [
    ['divide-by-splitting', [4, 5, 6, 7, 8].flatMap(divisor => [12, 13, 14]
        .map(quotient => [divisor * quotient, divisor] as const).filter(([dividend]) => dividend <= 100))],
    ['divide-by-scaling', [4, 6, 8].flatMap(divisor => [7, 8, 9, 11]
        .map(quotient => [divisor * quotient, divisor] as const))]
] as const;

export const arithmeticAdaptations = {addition, subtraction, multiplication, division} satisfies Record<ArithmeticOperation, readonly [Adaptation, Adaptation]>;
