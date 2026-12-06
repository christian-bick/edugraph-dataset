import {renderToStaticMarkup} from 'react-dom/server';
import {describe, expect, it} from 'vitest';
import {makeSignedRationalAxis, makeSignedRationalLocation} from '../../../generators/number/signed-rational-axis-helpers.ts';
import type {ViewRenderPayload} from '../../../types/ml-engine.ts';
import type {RationalLineRelationProblem} from '../../../types/problems.ts';
import {RationalDirectedSumExplanationCore} from './rational-directed-sum-explanation/view.tsx';
import {SubtractionAsInverseExplanationCore} from './subtraction-as-inverse-explanation/view.tsx';

const axis = makeSignedRationalAxis({numerator: 1, denominator: 2}, -4, 4);
const start = makeSignedRationalLocation(axis, 3);
const leftSum: RationalLineRelationProblem = {
    kind: 'rational-line-relations', relation: 'directed-sum', axis, start,
    displacement: {numerator: -1, denominator: 1}, magnitude: {numerator: 1, denominator: 1},
    end: makeSignedRationalLocation(axis, 1)
};
const rightSum: RationalLineRelationProblem = {
    ...leftSum, displacement: {numerator: 1, denominator: 1}, end: makeSignedRationalLocation(axis, 5)
};
const subtractNegative: RationalLineRelationProblem = {
    kind: 'rational-line-relations', relation: 'subtract-as-inverse', axis, start: makeSignedRationalLocation(axis, 2),
    subtrahend: {numerator: -1, denominator: 2}, inverse: {numerator: 1, denominator: 2},
    end: makeSignedRationalLocation(axis, 3)
};

function payload<T extends 'rational-directed-sum-explanation' | 'subtraction-as-inverse-explanation'>(
    viewId: T, data: RationalLineRelationProblem, isSolutionView: boolean
): ViewRenderPayload<T> {
    return {viewId, problem: {type: 'arithmetic', data, labels: []}, targetLabels: [], seed: 1, isSolutionView};
}

describe('rational line explanations', () => {
    it('keeps the signed scale and givens visible without marking the answer', () => {
        const sumQuestion = renderToStaticMarkup(<RationalDirectedSumExplanationCore
            payload={payload('rational-directed-sum-explanation', leftSum, false)} />);
        expect(sumQuestion).toContain('-1/2 + (-1)');
        expect(sumQuestion).toContain('How far is the addend from 0?');
        expect(sumQuestion).toContain('data-role="start-point" data-tick-index="3"');
        expect(sumQuestion).toContain('>0</text>');
        expect(sumQuestion).not.toContain('data-role="endpoint"');
        expect(sumQuestion).not.toContain('data-role="directed-sum-solution"');

        const inverseQuestion = renderToStaticMarkup(<SubtractionAsInverseExplanationCore
            payload={payload('subtraction-as-inverse-explanation', subtractNegative, false)} />);
        expect(inverseQuestion).toContain('-1 − (-1/2)');
        expect(inverseQuestion).toContain('Which number adds to -1/2 to make 0?');
        expect(inverseQuestion).toContain('data-role="start-point" data-tick-index="2"');
        expect(inverseQuestion).toContain('>0</text>');
        expect(inverseQuestion).not.toContain('data-role="endpoint"');
        expect(inverseQuestion).not.toContain('data-role="subtraction-as-inverse-solution"');
    });

    it('draws left and right moves aligned with the signed addend and exact endpoint', () => {
        const left = renderToStaticMarkup(<RationalDirectedSumExplanationCore
            payload={payload('rational-directed-sum-explanation', leftSum, true)} />);
        expect(left).toContain('negative, so move left');
        expect(left).toContain('Its distance from 0, or absolute value, is 1, so move 1 unit.');
        expect(left).toContain('-1/2 + (-1) = -3/2.');
        expect(left).toContain('data-role="endpoint" data-tick-index="1"');
        expect(left).toContain('data-role="solution-move"><line x1="275" x2="125"');

        const right = renderToStaticMarkup(<RationalDirectedSumExplanationCore
            payload={payload('rational-directed-sum-explanation', rightSum, true)} />);
        expect(right).toContain('positive, so move right');
        expect(right).toContain('-1/2 + (+1) = 1/2.');
        expect(right).toContain('data-role="endpoint" data-tick-index="5"');
        expect(right).toContain('data-role="solution-move"><line x1="275" x2="425"');
    });

    it('demonstrates the equality and verifies the inverse move by returning to the start', () => {
        const inverseSolution = renderToStaticMarkup(<SubtractionAsInverseExplanationCore
            payload={payload('subtraction-as-inverse-explanation', subtractNegative, true)} />);
        expect(inverseSolution).toContain('-1 − (-1/2) = -1 + (+1/2) = -1/2.');
        expect(inverseSolution).toContain('(+1/2) + (-1/2) = 0.');
        expect(inverseSolution).toContain('data-role="solution-move"><line x1="200" x2="275"');
        expect(inverseSolution).toContain('data-role="return-move"><line x1="275" x2="200"');
    });

    it('rejects a mismatched endpoint or an invalid inverse', () => {
        expect(() => renderToStaticMarkup(<RationalDirectedSumExplanationCore
            payload={payload('rational-directed-sum-explanation', {...leftSum, end: start}, true)} />)).toThrow();
        expect(() => renderToStaticMarkup(<SubtractionAsInverseExplanationCore
            payload={payload('subtraction-as-inverse-explanation', {...subtractNegative, inverse: {numerator: 1, denominator: 1}}, true)} />)).toThrow();
    });
});
