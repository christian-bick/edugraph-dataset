import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import type {StatisticalGraphProblem} from '../../../../types/problems.ts';
import type {CategoryConclusionViewConfig} from './spec.ts';
import {CategoryConclusionCore} from './view.tsx';

const render = (format: CategoryConclusionViewConfig['format'], isSolutionView: boolean) => {
    const data: StatisticalGraphProblem = {
        categories: [{id: 'apple', count: 3}, {id: 'book', count: 8}, {id: 'kite', count: 5}], scale: 1
    };
    return renderToStaticMarkup(<CategoryConclusionCore config={{format}} payload={{
        problem: {type: 'statistics', data, labels: []}, viewId: 'category-conclusion', targetLabels: [], seed: 1, isSolutionView
    }} />);
};

it.each([
    ['table', 'Recorded item counts'], ['pictures', 'Picture graph of the recorded items'], ['bars', 'Bar chart of category frequencies']
] as const)('displays the requested %s and supports a conclusion about the observed collection', (format, label) => {
    const question = render(format, false);
    expect(question).toContain(label);
    expect(question).not.toContain('context-conclusion');
    const solution = render(format, true);
    expect(solution).toContain(label);
    expect(solution).toContain('In this class’s collection, books were most common.');
    for (const count of ['8 books', '5 kites', '3 apples']) expect(solution).toContain(count);
});
