import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import {DecimalMethodComparisonGenerator} from '../../../../generators/arithmetic/decimal-method-comparison/generator.ts';
import {setSeed} from '../../../../lib/random.ts';
import type {DecimalMethodComparisonProblem} from '../../../../types/problems.ts';
import {DecimalMethodSelectionCore} from './view.tsx';

const generator = new DecimalMethodComparisonGenerator();

function render(data: DecimalMethodComparisonProblem, isSolutionView: boolean, seed = 2): string {
    return renderToStaticMarkup(<DecimalMethodSelectionCore payload={{
        problem: {type: 'arithmetic', data, labels: []},
        targetLabels: [],
        viewId: 'decimal-method-selection',
        seed,
        isSolutionView
    }} />);
}

it.each(['addition', 'subtraction'] as const)('contrasts decimal alignment with aligning the last digit for %s', operation => {
    setSeed(12);
    const {data} = generator.generate({operation});
    if (data.operation !== operation) throw new Error('Expected the requested operation.');
    const question = render(data, false);
    const solution = render(data, true);
    expect(question).toContain('Line up the decimal points');
    expect(question).toContain('Line up the last written digits');
    expect(question).toContain(data.work.alignment.topNumeral);
    expect(question).not.toContain('data-selected=');
    expect(question).not.toContain('data-role="decimal-method-result"');
    expect(solution).toContain('data-role="aligned-column-calculation"');
    expect(solution).toContain('data-role="regrouping"');
    expect(solution).toContain(data.work.result.numeral);
    expect(solution).toContain('between the ones and tenths columns');
});

it('holds the whole-number product in common and restores the places from both factors', () => {
    setSeed(28);
    const {data} = generator.generate({operation: 'multiplication'});
    if (data.operation !== 'multiplication') throw new Error('Expected multiplication.');
    const question = render(data, false);
    const solution = render(data, true);
    expect(question).toContain('data-role="whole-number-product"');
    expect(question).toContain('point 3 places');
    expect(question).toContain('point 2 places');
    expect(question).not.toContain('data-role="coefficient-multiplication"');
    expect(solution.match(/data-role="coefficient-partial-product"/g)).toHaveLength(data.work.partialRows.length);
    expect(solution).toContain('Their product counts thousandths');
    expect(solution).toContain(data.work.product.numeral);
});

it('chooses the equivalent division and aligns the quotient point to the normalized dividend', () => {
    setSeed(63);
    const {data} = generator.generate({operation: 'division'});
    if (data.operation !== 'division') throw new Error('Expected division.');
    const question = render(data, false);
    const solution = render(data, true);
    expect(question).toContain('Multiply both numbers by 100');
    expect(question).toContain('Multiply only the divisor by 100');
    expect(question).not.toContain('data-role="decimal-quotient"');
    expect(solution).toContain('data-role="decimal-quotient"');
    expect(solution.match(/data-role="decimal-division-step"/g)).toHaveLength(2);
    expect(solution).toContain('the point in the new dividend');
    expect(solution).toContain(data.work.quotient.numeral);
});

it('moves the displayed choice with the presentation seed and rejects a duplicate method', () => {
    setSeed(22);
    const {data} = generator.generate({operation: 'multiplication'});
    if (data.operation !== 'multiplication') throw new Error('Expected multiplication.');
    expect(render(data, true, 2)).toContain('data-role="applicable-method">Method A applies.');
    expect(render(data, true, 3)).toContain('data-role="applicable-method">Method B applies.');
    expect(render(data, false, 2)).toEqual(render(data, false, 2));
    const first = data.methods[0];
    expect(() => render({...data, methods: [first, first]}, true)).toThrow('one applicable decimal method');
});
