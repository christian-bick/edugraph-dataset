import {renderToStaticMarkup} from 'react-dom/server';
import {describe, expect, it} from 'vitest';
import type {CountingOneOffsetProblem} from '../../../../types/problems.ts';
import {SymbolicNumberNeighborsCore} from './view.tsx';

const before: CountingOneOffsetProblem = {
    stepSize: 1,
    incDecType: 'dec',
    numObjects: 100,
    simpleAnswer: 100,
    incDecAnswer: 99,
    startPlaceValue: {hundreds: 1, tens: 0, ones: 0},
    resultPlaceValue: {hundreds: 0, tens: 9, ones: 9},
    endpointNeighbors: [{start: 1, neighbor: 0}, {start: 1_000_000, neighbor: 999_999}]
};

const after: CountingOneOffsetProblem = {
    stepSize: 1,
    incDecType: 'inc',
    numObjects: 99,
    simpleAnswer: 99,
    incDecAnswer: 100,
    startPlaceValue: before.resultPlaceValue,
    resultPlaceValue: before.startPlaceValue,
    endpointNeighbors: [{start: 0, neighbor: 1}, {start: 999_999, neighbor: 1_000_000}]
};

function render(data: CountingOneOffsetProblem, isSolutionView: boolean) {
    return renderToStaticMarkup(<SymbolicNumberNeighborsCore config={{}} payload={{
        viewId: 'symbolic-number-neighbors',
        problem: {type: 'counting', data, labels: []},
        targetLabels: [],
        seed: 1,
        isSolutionView
    }} />);
}

function cells(html: string, role: 'start' | 'answer') {
    return [...html.matchAll(new RegExp(`<td data-neighbor-role="${role}"[^>]*>([^<]*)</td>`, 'g'))].map(([, value]) => value);
}

describe('symbolic whole-number neighbors', () => {
    it.each([
        {direction: 'before', data: before, starts: ['100', '1', '1,000,000'], answers: ['99', '0', '999,999']},
        {direction: 'after', data: after, starts: ['99', '0', '999,999'], answers: ['100', '1', '1,000,000']}
    ])('asks for all three $direction values and reveals the correct neighbors in solution mode', ({direction, data, starts, answers}) => {
        const question = render(data, false);
        const solution = render(data, true);
        expect(question).toContain(`Write the number immediately ${direction} each starting number.`);
        expect(question).toContain('Whole numbers from 0 to 1,000,000');
        expect(solution).toContain('Whole numbers from 0 to 1,000,000');
        expect(cells(question, 'start')).toEqual(starts);
        expect(cells(question, 'answer')).toEqual(['', '', '']);
        expect(cells(solution, 'start')).toEqual(starts);
        expect(cells(solution, 'answer')).toEqual(answers);
    });

    it('rejects reversed direction and an invalid boundary case', () => {
        expect(() => render({...before, incDecAnswer: 101}, false)).toThrow('Expected one-step whole-number neighbors');
        expect(() => render({...after, endpointNeighbors: [{start: 0, neighbor: -1}, {start: 999_999, neighbor: 1_000_000}]}, true))
            .toThrow('Expected one-step whole-number neighbors');
    });
});
