import {renderToStaticMarkup} from 'react-dom/server';
import {describe, expect, it} from 'vitest';
import type {AdditiveChangeProblem} from '../../../../types/problems.ts';
import {OperationsAdditiveMeaningCore} from './view.tsx';

const addition: AdditiveChangeProblem = {
    kind: 'additive-change', operation: 'addition', initialObjectIds: [4, 1, 3, 2], changedObjectIds: [6, 5],
    resultObjectIds: [3, 5, 1, 6, 2, 4]
};

const subtraction: AdditiveChangeProblem = {
    kind: 'additive-change', operation: 'subtraction', initialObjectIds: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11],
    changedObjectIds: [10, 2, 6, 9], resultObjectIds: [1, 3, 4, 5, 7, 8, 11]
};

const render = (data: AdditiveChangeProblem, isSolutionView: boolean): string => renderToStaticMarkup(
    <OperationsAdditiveMeaningCore config={{}} payload={{
        problem: {type: 'arithmetic', data, labels: []}, viewId: 'operations-additive-meaning',
        targetLabels: [], seed: 1, isSolutionView
    }} />
);

const panels = (markup: string): string[] => Array.from(markup.matchAll(/<figure[^>]*>.*?<\/figure>/g), match => match[0]);

function colorsById(markup: string, group: 'initial' | 'change' | 'result'): Record<number, string> {
    const panel = panels(markup).find(body => body.includes(`data-role="counter-group-${group}"`))!;
    const tokens = [...panel.matchAll(/data-object-id="(\d+)"[^>]*>[^<]*<span[^>]*data-color="([^"]+)"/g)];
    return Object.fromEntries(tokens.map(([, id, color]) => [Number(id), color]));
}

describe('meaning of additive quantities in a modeled change', () => {
    it('shows the same complete evidence in both modes and keeps joined counters identifiable', () => {
        const question = render(addition, false);
        const solution = render(addition, true);
        expect(question).toContain('4 + 2 = 6');
        expect(solution).toContain('4 + 2 = 6');
        expect(question).toContain('What does each number in the equation represent');
        expect(question).not.toContain('data-role="additive-interpretation"');
        expect(solution).toContain('<strong>4</strong> is the number of counters in the starting group.');
        expect(solution).toContain('<strong>2</strong> is the number of counters added.');
        expect(solution).toContain('<strong>6</strong> is the number of counters in the group after the change.');
        expect(panels(solution)).toEqual(panels(question));
        expect(colorsById(question, 'initial')).toEqual({1: 'blue', 2: 'blue', 3: 'blue', 4: 'blue'});
        expect(colorsById(question, 'change')).toEqual({5: 'red', 6: 'red'});
        expect(colorsById(question, 'result')).toEqual({1: 'blue', 2: 'blue', 3: 'blue', 4: 'blue', 5: 'red', 6: 'red'});
        expect(question.match(/<img[^>]*src="\/icons\/wooden-counters\.png"/g)).toHaveLength(12);
    });

    it('pinpoints the removed group within the starting set and excludes it from the result', () => {
        const question = render(subtraction, false);
        const solution = render(subtraction, true);
        expect(question).toContain('11 − 4 = 7');
        expect(solution).toContain('11 − 4 = 7');
        expect(question).toContain('Counters removed');
        expect(panels(solution)).toEqual(panels(question));
        const initial = colorsById(question, 'initial');
        const removed = colorsById(question, 'change');
        const result = colorsById(question, 'result');
        expect(removed).toEqual({2: 'red', 6: 'red', 9: 'red', 10: 'red'});
        expect(Object.entries(initial).filter(([, color]) => color === 'red')).toEqual(Object.entries(removed));
        expect(result).toEqual({1: 'blue', 3: 'blue', 4: 'blue', 5: 'blue', 7: 'blue', 8: 'blue', 11: 'blue'});
        expect(solution).toContain('<strong>11</strong> is the number of counters in the starting group.');
        expect(solution).toContain('<strong>4</strong> is the number of counters removed.');
        expect(solution).toContain('<strong>7</strong> is the number of counters in the group after the change.');
    });

    it('rejects a same-sized result containing the wrong actual counters', () => {
        expect(() => render({...addition, resultObjectIds: [1, 2, 3, 4, 7, 8]}, false)).toThrow('consistent change');
        expect(() => render({...subtraction, resultObjectIds: [1, 2, 3, 4, 5, 7, 8]}, true)).toThrow('consistent change');
    });
});
