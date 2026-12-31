import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import type {StatisticalGraphProblem} from '../../../../types/problems.ts';
import {BarCategoryDifferenceCore} from './view.tsx';

const render = (scale: StatisticalGraphProblem['scale'], isSolutionView: boolean) => renderToStaticMarkup(
    <BarCategoryDifferenceCore config={{axisStep: scale}} payload={{
        problem: {
            type: 'statistics', labels: [], data: {
                categories: [{id: 'apple', count: 6 * scale}, {id: 'book', count: 2 * scale}, {id: 'kite', count: 3 * scale}],
                scale, operation: 'subtraction', operandCategoryIds: ['apple', 'book'], answer: 4 * scale
            }
        }, viewId: 'bar-category-difference', targetLabels: [], seed: 1, isSolutionView
    }} />
);

it.each([1, 2, 5, 10] as const)('uses the scale step %i and withholds the two readings until the solution', scale => {
    const question = render(scale, false);
    const solution = render(scale, true);
    expect(question).toContain('How many more apples than books are shown?');
    expect(question).toContain(`>${8 * scale}</span>`);
    expect(question.match(/data-role="bar"/g)).toHaveLength(3);
    expect(question).not.toContain('read-count');
    expect(question).not.toContain('difference-equation');
    expect(solution.match(/data-role="read-count"/g)).toHaveLength(2);
    expect(solution).toContain(`${6 * scale} − ${2 * scale} = ${4 * scale}`);
});
