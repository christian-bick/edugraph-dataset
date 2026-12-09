import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import type {FunctionPropertyEvidence} from '../../../../types/functions-and-bivariate-statistics.ts';
import {FunctionGraphTask} from '../function-graph-tasks.tsx';

type Parity = Extract<FunctionPropertyEvidence, {kind: 'parity'}>;
function render(property: Parity['property'], presentation: 'graph' | 'formula', answer: boolean) {
    const relation: Parity = {kind: 'parity', property, factor: 4, constant: 2};
    return renderToStaticMarkup(<FunctionGraphTask mode="Parity" data={{kind: 'function-graphs', relation}}
        presentation={presentation} answer={answer}/>);
}

it('keeps the marked coordinates outside the plot and uses the same graph in each mode', () => {
    const question = render('odd', 'graph', false);
    const solution = render('odd', 'graph', true);
    const figure = question.match(/<figure>.*?<\/figure>/)?.[0];
    expect(figure).toContain('</svg><figcaption');
    expect(figure).toContain('(-1, -4), (0, 0), (1, 4)');
    expect(figure?.split('</svg>')[0]).not.toContain('(-1, -4)');
    expect(solution).toContain(figure);
    expect(solution).toContain('(1, 4) rotates to (-1, -4)');
    expect(solution).toContain('The function is odd.');
    expect(solution).not.toContain('x³');
    expect(solution).not.toContain('(−x)³');
});

it('uses reflection for even graphs and witnesses against both symmetries for neither', () => {
    const even = render('even', 'graph', true);
    expect(even).toContain('(1, 6) reflects to (-1, 6)');
    expect(even).not.toContain('x²');
    const neither = render('neither', 'graph', true);
    expect(neither).toContain('different heights');
    expect(neither).toContain('(0, 2) to (0, -2)');
    expect(neither).toContain('neither even nor odd');
});

it('retains the given formula and its identity in the symbolic presentation', () => {
    expect(render('odd', 'formula', false)).toContain('f(x) = 4x³');
    expect(render('odd', 'formula', true)).toContain('f(−x) = 4(−x)³ = −f(x)');
});

it.each(['even', 'odd', 'neither'] as const)('leaves the %s classification to the learner in both presentations', property => {
    const graph = render(property, 'graph', false);
    expect(graph).toContain('Is it even, odd or neither?');
    expect(graph).not.toContain('Test for');
    const formula = render(property, 'formula', false);
    expect(formula).toContain('Is the function even, odd or neither?');
    expect(formula).toContain('Compare f(−x) with f(x) and −f(x)');
});
