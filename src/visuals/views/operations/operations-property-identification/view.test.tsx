import {renderToStaticMarkup} from 'react-dom/server';
import {describe, expect, it} from 'vitest';
import type {ArithmeticPropertyProblem} from '../../../../types/problems.ts';
import {OperationsPropertyIdentificationCore} from './view.tsx';

const commutative: ArithmeticPropertyProblem = {
    operation: 'addition', propertyLaw: 'commutative', num1: 7, num2: 6, num3: 3, answer: 16
};
const associative: ArithmeticPropertyProblem = {
    operation: 'multiplication', propertyLaw: 'associative', num1: 2, num2: 3, num3: 5, answer: 30
};
const distributive: ArithmeticPropertyProblem = {
    operation: 'multiplication', propertyLaw: 'distributive', num1: 4, num2: 10, num3: 3,
    combinedFactor: 13, partialProducts: [40, 12], answer: 52
};

function render(data: ArithmeticPropertyProblem, isSolutionView: boolean, seed = 0) {
    return renderToStaticMarkup(<OperationsPropertyIdentificationCore config={{}} payload={{
        viewId: 'operations-property-identification',
        problem: {type: 'arithmetic', data, labels: []}, targetLabels: [], seed, isSolutionView
    }} />);
}

describe('identify an unnamed arithmetic property', () => {
    it.each([
        [commutative, '7 + 6 + 3', '3 + 6 + 7', 'Commutative property'],
        [associative, '(2 × 3) × 5', '2 × (3 × 5)', 'Associative property'],
        [distributive, '4 × (10 + 3)', '(4 × 10) + (4 × 3)', 'Distributive property']
    ] as const)('shows both complete expressions for %s and reveals its classification only in the solution',
        (data, left, right, property) => {
            const question = render(data, false);
            const solution = render(data, true);
            const equation = `<span>${left}</span><span>=</span><span>${right}</span>`;
            expect(question).toContain(equation);
            expect(solution).toContain(equation);
            expect(question.match(/data-option=/g)).toHaveLength(3);
            expect(question).not.toContain('data-selected');
            expect(question).not.toContain(' property');
            expect(solution.match(/data-selected="true"/g)).toHaveLength(1);
            expect(solution).toContain(`data-option="${data.propertyLaw}" data-selected="true"`);
            expect(solution).toContain(property);
        });

    it('uses the seed to keep a stable order within each question and solution pair', () => {
        const order = (isSolutionView: boolean, seed: number) =>
            [...render(commutative, isSolutionView, seed).matchAll(/data-option="([^"]+)"/g)].map(match => match[1]);
        expect(order(false, 0)).toEqual(order(true, 0));
        expect(order(false, 1)).toEqual(order(true, 1));
        expect(order(false, 0)).not.toEqual(order(false, 1));
    });

    it('rejects invalid quantities before showing a false relation', () => {
        expect(() => render({...distributive, partialProducts: [40, 13]}, false))
            .toThrow('The distributive relation must preserve the sum, both partial products, and their total.');
    });
});
