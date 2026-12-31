import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import type {ContextualRoundingProblem} from '../../../../types/problems.ts';
import {NumbersRoundingJustificationCore} from './view.tsx';

const integer: ContextualRoundingProblem = {kind: 'contextual-rounding', quantity: 217, tolerance: 3,
    unitsPerWhole: 1, places: [10, 100]};
const decimal: ContextualRoundingProblem = {...integer, quantity: 200_206, tolerance: 6, unitsPerWhole: 1000};

function render(data: ContextualRoundingProblem, isSolutionView: boolean) {
    return renderToStaticMarkup(<NumbersRoundingJustificationCore payload={{viewId: 'numbers-rounding-justification',
        problem: {type: 'arithmetic', data, labels: []}, targetLabels: [], seed: 1, isSolutionView}} />);
}

it('gives the input, limit, place names and justification task with the work withheld', () => {
    const whole = render(integer, false);
    const fraction = render(decimal, false);
    expect(whole).toContain('rounded value for 217');
    expect(whole).toContain('Nearest ten');
    expect(whole).toContain('Nearest hundred');
    expect(fraction).toContain('rounded value for 200.206');
    expect(fraction).toContain('at most 0.006');
    expect(fraction).toContain('Nearest hundredth');
    expect(fraction).toContain('Nearest tenth');
    for (const html of [whole, fraction]) {
        expect(html).toContain('use its error to justify your choice');
        expect(html).not.toContain('data-role="rounding-options"');
        expect(html).not.toContain('data-role="rounding-justification"');
    }
});

it('shows that the coarser integer choice exceeds the error limit', () => {
    const html = render(integer, true);
    expect(html).toContain('Nearest ten gives 220.');
    expect(html).toContain('Nearest hundred has an error of 17, which exceeds the limit.');
    expect(html.match(/data-role="chosen-place"/g)).toHaveLength(1);
});

it('uses inclusive bounds and displays the precision of the chosen decimal place', () => {
    const both = render(decimal, true);
    expect(both).toContain('Nearest tenth gives 200.2.');
    expect(both).toContain('equal to the limit of 0.006');
    expect(both).toContain('Nearest tenth is the coarser of the two offered places.');
    expect(both).not.toContain('200.200');

    const fineOnly = render({...decimal, quantity: 200_217, tolerance: 4}, true);
    expect(fineOnly).toContain('Nearest hundredth gives 200.22.');
    expect(fineOnly).toContain('below the limit of 0.004');
    expect(fineOnly).toContain('Nearest tenth has an error of 0.017, which exceeds the limit.');
});

it('rejects a rounding choice without an attainable error limit', () => {
    expect(() => render({...integer, tolerance: 1}, true)).toThrow('achievable error limit');
});
