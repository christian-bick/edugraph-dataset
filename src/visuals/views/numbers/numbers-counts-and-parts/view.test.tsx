import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import type {WholeAndFractionQuantityProblem} from '../../../../types/problems.ts';
import {NumbersCountsAndPartsCore} from './view.tsx';

const render = (context: WholeAndFractionQuantityProblem['context'], isSolutionView: boolean, equalParts = 5) =>
    renderToStaticMarkup(<NumbersCountsAndPartsCore config={{}} payload={{
        problem: {type: 'measurement', data: {kind: 'whole-and-fraction-quantity', context, count: 6, usedParts: 3, equalParts}, labels: []},
        viewId: 'numbers-counts-and-parts', targetLabels: [], seed: 1, isSolutionView
    }} />);

it.each([['planting', 'pots', 'L'], ['decorating', 'boxes', 'm'], ['baking', 'trays', 'kg']] as const)
('writes separate quantities with their matching units in the %s context', (context, item, unit) => {
    const question = render(context, false);
    expect(question).toContain(`six ${item}`);
    expect(question).toContain('three of the five equal parts');
    expect(question).not.toContain('written-quantity');
    const solution = render(context, true);
    expect(solution).toContain(`6 ${item}`);
    expect(solution).toContain(`3/5 ${unit}`);
});

it('rejects a used portion equal to or greater than the whole', () => {
    expect(() => render('planting', true, 3)).toThrow('proper fraction');
});
