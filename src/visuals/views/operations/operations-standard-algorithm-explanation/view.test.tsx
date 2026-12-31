import {renderToStaticMarkup} from 'react-dom/server';
import {describe, expect, it} from 'vitest';
import type {StandardAlgorithmProblem} from '../../../../types/problems.ts';
import {OperationsStandardAlgorithmExplanationCore} from './view.tsx';

const addition: StandardAlgorithmProblem = {
    task: 'standard-algorithm', operation: 'addition', topValue: 567, bottomValue: 189, result: 756,
    columns: [
        {placeValue: 1, topDigit: 7, bottomDigit: 9, regroupIn: 0, regroupOut: 1, workingValue: 16, resultDigit: 6},
        {placeValue: 10, topDigit: 6, bottomDigit: 8, regroupIn: 1, regroupOut: 1, workingValue: 15, resultDigit: 5},
        {placeValue: 100, topDigit: 5, bottomDigit: 1, regroupIn: 1, regroupOut: 0, workingValue: 7, resultDigit: 7}
    ]
};

const subtraction: StandardAlgorithmProblem = {
    task: 'standard-algorithm', operation: 'subtraction', topValue: 5234, bottomValue: 1789, result: 3445,
    columns: [
        {placeValue: 1, topDigit: 4, bottomDigit: 9, regroupIn: 0, regroupOut: 1, workingValue: 14, resultDigit: 5},
        {placeValue: 10, topDigit: 3, bottomDigit: 8, regroupIn: 1, regroupOut: 1, workingValue: 12, resultDigit: 4},
        {placeValue: 100, topDigit: 2, bottomDigit: 7, regroupIn: 1, regroupOut: 1, workingValue: 11, resultDigit: 4},
        {placeValue: 1000, topDigit: 5, bottomDigit: 1, regroupIn: 1, regroupOut: 0, workingValue: 4, resultDigit: 3}
    ]
};

function render(data: StandardAlgorithmProblem, isSolutionView: boolean) {
    return renderToStaticMarkup(<OperationsStandardAlgorithmExplanationCore config={{}} payload={{
        viewId: 'operations-standard-algorithm-explanation', problem: {type: 'arithmetic', data, labels: []},
        targetLabels: [], seed: 1, isSolutionView
    }} />);
}

describe('written standard-algorithm explanation', () => {
    it('shows completed written work and keeps the explanation for the solution', () => {
        const question = render(addition, false);
        expect(question).toContain('567 + 189 = 756');
        expect(question).toContain('why the work starts with ones');
        expect(question).not.toContain('Blank result digit');
        expect(question).not.toContain('bg-emerald-50');
        expect(question).not.toContain('Exchange ten of them');

        const solution = render(addition, true);
        expect(solution).toContain('The ones column has 16 units');
        expect(solution).toContain('one unit in the tens place');
    });

    it('explains the value-preserving exchange in subtraction', () => {
        expect(render(subtraction, true)).toContain('one unit of the tens place for ten units of the ones place');
    });

    it('rejects a completed layout whose recorded result is inconsistent', () => {
        expect(() => render({...addition, result: 755}, true)).toThrow('The arithmetic and place-value records must agree');
    });
});
