import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import type {ViewRenderPayload} from '../../../types/ml-engine.ts';
import type {EverydayFunctionRecordsProblem} from '../../../types/problems.ts';
import {FunctionRecordConstructionCore} from './function-record-construction/view.tsx';
import {FunctionRecordDescriptionCore} from './function-record-description/view.tsx';
import {FunctionRecordTransferCore} from './function-record-transfer/view.tsx';

const data: EverydayFunctionRecordsProblem = {
    kind: 'everyday-function-records', context: 'poster-order', fixedAmount: 2, amountPerItem: 3,
    records: [{x: 1, y: 5}, {x: 2, y: 8}, {x: 3, y: 11}, {x: 4, y: 14}, {x: 5, y: 17}]
};

type View = 'function-record-description' | 'function-record-construction' | 'function-record-transfer';
const payload = <Id extends View>(viewId: Id, isSolutionView: boolean): ViewRenderPayload<Id> => ({
    problem: {type: 'arithmetic', data, labels: []}, viewId, targetLabels: [], seed: 1, isSolutionView
});

const count = (html: string, match: string) => html.split(match).length - 1;

it.each(['table', 'plot'] as const)('describes the exact contextual function from a %s', representation => {
    const render = (solution: boolean) => renderToStaticMarkup(<FunctionRecordDescriptionCore
        payload={payload('function-record-description', solution)} config={{representation}} />);
    const question = render(false);
    const solution = render(true);
    expect(count(question, representation === 'table' ? 'data-input=' : 'data-point="given"')).toBe(5);
    expect(question).not.toContain('charges 2 euros');
    expect(solution).toContain('charges 2 euros for setup and 3 euros for each poster');
    expect(solution).toContain('The record pairs 3 posters with 11 euros');
    expect(solution).toContain('Total print cost (€)');
});

it('constructs both representations from the verbal rule on paper', () => {
    const render = (solution: boolean) => renderToStaticMarkup(<FunctionRecordConstructionCore
        payload={payload('function-record-construction', solution)} config={{digital: false}} />);
    const question = render(false);
    const solution = render(true);
    expect(question).toContain('charges 2 euros for setup and 3 euros for each poster');
    expect(count(question, '>□</td>')).toBe(5);
    expect(question).not.toContain('data-point=');
    expect(count(solution, 'data-point="plotted"')).toBe(5);
    expect(solution).toContain('(1, 5), (2, 8), (3, 11), (4, 14), (5, 17)');
});

it('gives blank output and axis-column fields in the digital question and shows the worked projection', () => {
    const render = (solution: boolean) => renderToStaticMarkup(<FunctionRecordConstructionCore
        payload={payload('function-record-construction', solution)} config={{digital: true}} />);
    const question = render(false);
    const solution = render(true);
    expect(count(question, 'Blank output for input')).toBe(5);
    expect(question).toContain('Horizontal axis column');
    expect(question).toContain('Vertical axis column');
    expect(count(question, 'Choose a column')).toBe(2);
    expect(question).not.toMatch(/<(form|button|input|select)\b/);
    expect(question).not.toContain('data-point=');
    expect(count(solution, 'data-point="plotted"')).toBe(5);
    expect(solution).not.toContain('Choose a column');
});

it.each([false, true])('transfers disjoint pairs, with digital graphing %s', digital => {
    const render = (solution: boolean) => renderToStaticMarkup(<FunctionRecordTransferCore
        payload={payload('function-record-transfer', solution)} config={{digital, givenPlot: [0, 3]}} />);
    const question = render(false);
    const solution = render(true);
    expect(count(question, 'data-point="given"')).toBe(2);
    expect(question).toContain('data-point="given" data-x="1" data-y="5"');
    expect(question).toContain('data-point="given" data-x="4" data-y="14"');
    expect(question).not.toContain('data-point="plotted"');
    expect(count(question, digital ? 'Blank output for input' : '>□</td>')).toBe(2);
    expect(question).toContain('>8</td>');
    expect(question).toContain('>11</td>');
    expect(question).toContain('>17</td>');
    expect(count(solution, 'data-point="given"')).toBe(2);
    expect(count(solution, 'data-point="plotted"')).toBe(3);
    expect(solution).toContain('Pairs added to the plot (2, 8), (3, 11), (5, 17)');
});
