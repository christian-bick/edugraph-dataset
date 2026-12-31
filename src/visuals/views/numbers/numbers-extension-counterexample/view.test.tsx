import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import type {NumberSystemBoundaryProblem} from '../../../../types/problems.ts';
import {NumbersExtensionCounterexampleCore} from './view.tsx';

const subtraction = {kind: 'number-system-boundary', operation: 'subtraction', operandRange: [1, 12],
    minuend: 2, subtrahend: 7, difference: -5} as const;
const division = {kind: 'number-system-boundary', operation: 'division', operandRange: [1, 12],
    quotient: {dividend: 8, divisor: 12, value: {numerator: 2, denominator: 3}}} as const;

function render(data: NumberSystemBoundaryProblem, solution: boolean) {
    return renderToStaticMarkup(<NumbersExtensionCounterexampleCore payload={{viewId: 'numbers-extension-counterexample',
        problem: {type: 'arithmetic', data, labels: []}, targetLabels: [], seed: 1, isSolutionView: solution}} />);
}

it('asks learners to choose both operands and withholds the witness for either operation', () => {
    const subtractQuestion = render(subtraction, false);
    expect(subtractQuestion).toContain('Choose both operands from 1 through 12');
    expect(subtractQuestion).toContain('Give a subtraction example');
    expect(subtractQuestion).not.toContain('2 − 7');
    expect(subtractQuestion).not.toContain('data-role="proof-calculation"');
    expect(render({...subtraction, minuend: 3, subtrahend: 9, difference: -6}, false)).toBe(subtractQuestion);
    expect(render({...subtraction, operandRange: [2, 12]}, false)).not.toBe(subtractQuestion);

    const divideQuestion = render(division, false);
    expect(divideQuestion).toContain('Give a division example with a nonzero divisor');
    expect(divideQuestion).not.toContain('8 ÷ 12');
    expect(divideQuestion).not.toContain('data-role="quotient-fraction"');
    expect(render({...division, quotient: {dividend: 3, divisor: 6, value: {numerator: 1, denominator: 2}}}, false))
        .toBe(divideQuestion);
});

it('shows how a negative difference extends natural numbers to integers', () => {
    const html = render(subtraction, true);
    expect(html).toContain('One counterexample');
    expect(html).toContain('2 − 7 = −5');
    expect(html).toContain('Both inputs are natural numbers');
    expect(html).toContain('The integers include this negative result');
});

it('proves that the exact quotient is strictly between consecutive integers and belongs to the rationals', () => {
    const html = render(division, true);
    expect(html).toContain('8 ÷ 12 =');
    expect(html.match(/data-role="quotient-fraction"/g)).toHaveLength(2);
    expect(html).toContain('strictly between 0 and 1');
    expect(html).toContain('a ratio of integers with a nonzero denominator');
    const reduced = {...division, quotient: {dividend: 2, divisor: 3, value: {numerator: 2, denominator: 3}}};
    expect(render(reduced, true).match(/data-role="quotient-fraction"/g)).toHaveLength(1);
});

it('rejects a wrong difference, disallowed operands, zero division and an inexact rational', () => {
    const invalid = [
        {...subtraction, difference: -4}, {...subtraction, operandRange: [3, 12] as const},
        {...division, quotient: {...division.quotient, divisor: 0}},
        {...division, quotient: {...division.quotient, value: {numerator: 1, denominator: 3}}}
    ];
    for (const data of invalid) expect(() => render(data, true)).toThrow('exact counterexample');
});
