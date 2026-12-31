import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import type {StatisticalGraphProblem} from '../../../types/problems.ts';
import {CategoryFrequencyTable} from './category-frequency-table.tsx';

const data: StatisticalGraphProblem = {
    categories: [{id: 'apple', count: 6}, {id: 'book', count: 2}, {id: 'kite', count: 8}],
    scale: 1
};

const render = (mode: 'construct' | 'lookup', isSolutionView: boolean) => renderToStaticMarkup(<CategoryFrequencyTable mode={mode} payload={{
    problem: {type: 'statistics', data, labels: []}, viewId: 'category-frequency-table', targetLabels: [], seed: 1, isSolutionView
}} />);

const texts = (html: string, role: string) => Array.from(html.matchAll(new RegExp(`data-role="${role}"[^>]*>([^<]*)<`, 'g')), match => match[1]);

it('provides the source totals beside a blank table and completes the headings and all rows in the solution', () => {
    const question = render('construct', false);
    expect(question).toContain('Category totals');
    expect(texts(question, 'table-heading')).toEqual(['', '']);
    expect(texts(question, 'frequency')).toEqual(['', '', '']);
    const solution = render('construct', true);
    expect(texts(solution, 'table-heading')).toEqual(['Category', 'Frequency']);
    expect(texts(solution, 'frequency').sort()).toEqual(['2', '6', '8']);
});

it('retains the complete table and reveals only the requested response after solving', () => {
    const question = render('lookup', false);
    const solution = render('lookup', true);
    expect(texts(question, 'frequency')).toEqual(texts(solution, 'frequency'));
    expect(texts(question, 'frequency-answer')).toEqual(['Frequency: __________']);
    expect(texts(solution, 'frequency-answer')[0]).toMatch(/^(Apples|Books|Kites) have a frequency of [268]\.$/);
    expect(solution.match(/frequency-row" class="bg-emerald/g)).toHaveLength(1);
    expect(question.match(/frequency-row" class="bg-emerald/g)).toBeNull();
});
