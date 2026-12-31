import {expect, it} from 'vitest';
import type {RationalPartialCalculationProblem} from '../problems.ts';
import {calculateRationalPartialSteps, isRationalPartialCalculationProblem} from './rational-partial-calculation.ts';

const r = (numerator: number, denominator = 1) => ({numerator, denominator});
const parts = [r(-2), r(-1, 3)] as const;
const rightSplit = [r(-2, 3), r(-7, 3)] as const;
const base = {kind: 'rational-partial-calculation', operands: rightSplit, parts} as const;
const addition = {...base, operation: 'addition', intermediate: r(-8, 3), result: r(-3)} as const;
const subtraction = {...base, operation: 'subtraction', intermediate: r(4, 3), result: r(5, 3)} as const;
const multiplication = {...base, operation: 'multiplication', partialResults: [r(4, 3), r(2, 9)], result: r(14, 9)} as const;
const division = {...base, operation: 'division', operands: [rightSplit[1], rightSplit[0]], partialResults: [r(3), r(1, 2)], result: r(7, 2)} as const;

it.each([addition, subtraction, multiplication, division] satisfies RationalPartialCalculationProblem[])(
    'matches independently worked $operation with signed fractions', expected => {
        expect(calculateRationalPartialSteps(expected.operation, expected.operands, parts)).toEqual(expected);
        expect(isRationalPartialCalculationProblem(expected)).toBe(true);
    }
);

it('uses exact reduced components even when intermediate cross-products are unsafe numbers', () => {
    const large = 2 ** 52 - 1;
    const parts = [r(1, large), r(large - 1, large)] as const;
    const calculation = calculateRationalPartialSteps('addition', [r(-1, large), r(1)], parts);
    expect(calculation).toMatchObject({intermediate: r(0), result: r(large - 1, large)});
    expect(isRationalPartialCalculationProblem(calculation)).toBe(true);
});

it('rejects counterfeit, undefined and noncanonical stages', () => {
    const invalid = [
        {...addition, parts: [parts[0], r(1, 3)]},
        {...subtraction, intermediate: r(1, 3)},
        {...multiplication, partialResults: [r(2, 9), r(4, 3)]},
        {...division, operands: [division.operands[0], r(0)]},
        {...division, result: r(14, 4)},
        {...division, operation: 'power'},
        {...division, parts: [r(-7, 3), r(0)]}
    ];
    for (const data of invalid) expect(isRationalPartialCalculationProblem(data)).toBe(false);
    expect(isRationalPartialCalculationProblem(null)).toBe(false);
});
