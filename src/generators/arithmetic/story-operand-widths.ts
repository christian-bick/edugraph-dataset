import type {ArithmeticOperation} from '../../types/problems.ts';

export type StoryOperations = readonly [ArithmeticOperation, ArithmeticOperation];
export interface StoryWidths {
    largest: number;
    dividends: number[];
    divisors: number[];
}

const digits = (value: number) => value < 10 ? 1 : value < 100 ? 2 : value < 1000 ? 3 : value < 10000 ? 4 : 5;

/** A second division uses the first result as dividend. Only a, b and c are primitive inputs.
 * The last width bucket groups every value above the largest exact ontology width. */
export function storyWidths(operations: StoryOperations, a: number, b: number, c: number, intermediate: number): StoryWidths {
    const largest = digits(Math.max(a, b, c));
    const dividends: number[] = [], divisors: number[] = [];
    if (operations[0] === 'division') {
        dividends.push(digits(a));
        divisors.push(digits(b));
    }
    if (operations[1] === 'division') {
        if (!dividends.includes(digits(intermediate))) dividends.push(digits(intermediate));
        if (!divisors.includes(digits(c))) divisors.push(digits(c));
    }
    return {largest, dividends: dividends.sort(), divisors: divisors.sort()};
}

export const widthKey = ({largest, dividends, divisors}: StoryWidths) =>
    [largest, dividends.join(''), divisors.join('')].join('/');
