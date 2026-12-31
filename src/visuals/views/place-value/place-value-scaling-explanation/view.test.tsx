import {renderToStaticMarkup} from 'react-dom/server';
import {describe, expect, it} from 'vitest';
import type {PlaceValueScalingProblem} from '../../../../types/problems.ts';
import {PlaceValueScalingExplanationCore} from './view.tsx';

const data: PlaceValueScalingProblem = {
    task: 'adjacent-place-scaling',
    number: 366421,
    digits: [3, 6, 6, 4, 2, 1],
    repeatedDigit: 6,
    leftPlace: {name: 'ten-thousands', exponent: 4, digitIndex: 1, value: 60000},
    rightPlace: {name: 'thousands', exponent: 3, digitIndex: 2, value: 6000},
    scaleFactor: 10
};

function render(isSolutionView: boolean, problemData = data) {
    return renderToStaticMarkup(<PlaceValueScalingExplanationCore config={{}} payload={{
        viewId: 'place-value-scaling-explanation',
        problem: {type: 'arithmetic', data: problemData, labels: []},
        targetLabels: [],
        seed: 1,
        isSolutionView
    }} />);
}

describe('adjacent-place scaling explanation', () => {
    it.each([false, true])('preserves both equations and the place chart in solution mode %s', isSolutionView => {
        const html = render(isSolutionView);
        expect(html).toContain('6000 × 10 = 60000');
        expect(html).toContain('60000 ÷ 10 = 6000');
        expect(html).toContain('Ten Thousands');
        expect(html).toContain('Thousands');
        expect(html.match(/<div[^>]*>\d<\/div>/g)).toHaveLength(6);
    });

    it('elicits a written explanation and reveals the exchange of place units only in the solution', () => {
        const question = render(false).replace(/<!--.*?-->/g, '');
        const solution = render(true);
        const explanation = '10 units in the thousands place make one unit in the ten thousands place.';
        expect(question).toContain('Explain in words why multiplying and dividing by 10 connect the values of the highlighted digits.');
        expect(question).not.toContain(explanation);
        expect(solution).toContain(explanation);
        expect(solution).toContain('Both highlighted digits count 6 units of their own place.');
        expect(solution).toContain('Dividing the value on the left by 10 reverses the exchange.');
    });

    it('rejects a payload whose place and value disagree', () => {
        expect(() => render(false, {...data, leftPlace: {...data.leftPlace, value: 6000}}))
            .toThrow('Expected one coherent factor-ten relationship');
    });
});
