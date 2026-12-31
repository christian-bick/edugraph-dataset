import {renderToStaticMarkup} from 'react-dom/server';
import {describe, expect, it} from 'vitest';
import {createWholeNumberPlaceValues} from '../../../../lib/whole-number-notation.ts';
import type {WholeNumberRepresentationsProblem} from '../../../../types/problems.ts';
import {PlaceValueRepresentationExplanationCore} from './view.tsx';

const data: WholeNumberRepresentationsProblem = {representations: [
    {number: 40_209, placeValues: createWholeNumberPlaceValues(40_209), sumOperands: [40_200, 9]},
    {number: 1_000_000, placeValues: createWholeNumberPlaceValues(1_000_000), sumOperands: [999_999, 1]}
]};

function render(isSolutionView: boolean, problemData = data) {
    return renderToStaticMarkup(<PlaceValueRepresentationExplanationCore config={{}} payload={{
        viewId: 'place-value-representation-explanation',
        problem: {type: 'arithmetic', data: problemData, labels: []},
        targetLabels: [],
        seed: 1,
        isSolutionView
    }} />);
}

describe('whole-number representation explanation', () => {
    it.each([false, true])('shows both complete equations and digit charts in solution mode %s', isSolutionView => {
        const html = render(isSolutionView);
        expect(html).toContain('40,200 + 9 = 40,209');
        expect(html).toContain('999,999 + 1 = 1,000,000');
        expect(html).toContain('>millions</th>');
        expect(html).toContain('>ten thousands</th>');
        const digitRows = [...html.matchAll(/>Digit<\/th>(.*?)<\/tr>/g)]
            .map(([, row]) => [...row!.matchAll(/<td[^>]*>(\d)<\/td>/g)].map(([, digit]) => digit).join(''));
        expect(digitRows).toEqual(['40209', '1000000']);
    });

    it('reveals every contribution and the regrouping explanation only in solution mode', () => {
        const question = render(false);
        const solution = render(true);
        expect(question).toContain('Explain in words how each place chart shows the total of its sum.');
        expect(question).not.toContain('>Value</th>');
        expect(question).not.toContain('adding one makes ten ones');
        expect(solution.match(/>Value<\/th>/g)).toHaveLength(2);
        expect(solution).toContain('>40,000</td>');
        expect(solution).toContain('>200</td>');
        expect(solution).toContain('>1,000,000</td>');
        expect(solution).toContain('A zero means there are no units in that place.');
        expect(solution).toContain('The last trade makes one million and leaves zero units in every lower place.');
    });

    it('rejects a wrong sum, a missing zero place and replacement of the required endpoint', () => {
        const [varied, endpoint] = data.representations;
        expect(() => render(false, {representations: [{...varied, sumOperands: [40_200, 5]}, endpoint]})).toThrow('Expected a whole-number place chart');
        expect(() => render(false, {representations: [{...varied, placeValues: varied.placeValues.filter(place => place.digit > 0)}, endpoint]}))
            .toThrow('Expected a whole-number place chart');
        expect(() => render(true, {representations: [varied, {...endpoint, sumOperands: [999_998, 2]}]})).toThrow('Expected a whole-number place chart');
    });
});
