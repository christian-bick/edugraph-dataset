import {renderToStaticMarkup} from 'react-dom/server';
import {describe, expect, it} from 'vitest';
import type {WholeNumberIntervalProblem} from '../../../../types/problems.ts';
import {NumbersLocateWholeCore} from './view.tsx';

const data: WholeNumberIntervalProblem = {
    kind: 'whole-number-interval',
    intervals: [
        {ticks: [120_000, 125_000, 130_000, 135_000, 140_000], pointIndex: 3},
        {ticks: [980_000, 985_000, 990_000, 995_000, 1_000_000], pointIndex: 4}
    ]
};

function render(isSolutionView: boolean, problemData = data) {
    return renderToStaticMarkup(<NumbersLocateWholeCore config={{}} payload={{
        viewId: 'numbers-locate-whole',
        problem: {type: 'arithmetic', data: problemData, labels: []},
        targetLabels: [],
        seed: 1,
        isSolutionView
    }} />);
}

describe('locating whole numbers on exact ticks', () => {
    it('supplies two labelled anchors and names each value without marking it', () => {
        const question = render(false);
        expect(question).toContain('Mark 135,000 on the number line.');
        expect(question).toContain('Mark 1,000,000 on the number line.');
        const labels = [...question.matchAll(/data-role="numberline-anchor">([^<]+)</g)].map(([, label]) => label);
        expect(labels).toEqual(['120,000', '125,000', '980,000', '985,000']);
        expect(question).not.toContain('data-role="numberline-marker"');
    });

    it('marks each exact tick and places one million at the rightmost tick', () => {
        const solution = render(true);
        expect(solution).toMatch(/data-role="numberline-marker" data-tick-index="3"><circle[^>]*cx="535"[^>]*>/);
        expect(solution).toMatch(/data-role="numberline-marker" data-tick-index="4"><circle[^>]*cx="692"[^>]*>.*>1,000,000<\/text>/);
        expect(solution.match(/data-role="numberline-tick"/g)).toHaveLength(10);
        expect(solution.match(/y1="44" y2="72"[^>]*data-role="numberline-tick"/g)).toHaveLength(2);
    });

    it('rejects uneven ticks and a second marker away from one million', () => {
        const [varied, endpoint] = data.intervals;
        expect(() => render(false, {...data, intervals: [{...varied, ticks: [120_000, 125_000, 131_000]}, endpoint]}))
            .toThrow('Expected two exact whole-number lines');
        expect(() => render(true, {...data, intervals: [varied, {...endpoint, pointIndex: 3}]}))
            .toThrow('Expected two exact whole-number lines');
    });
});
