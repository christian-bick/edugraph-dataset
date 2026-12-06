import {renderToStaticMarkup} from 'react-dom/server';
import {describe, expect, it} from 'vitest';
import {makeSignedRationalAxis, makeSignedRationalLocation} from '../../../../generators/number/signed-rational-axis-helpers.ts';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {RationalDistanceContextProblemCore} from '../rational-distance-context-problem/view.tsx';
import type {RationalDistanceProblem} from '../rational-distance-diagram.tsx';
import {RationalDistanceRuleExplanationCore} from './view.tsx';

const axis = makeSignedRationalAxis({numerator: 1, denominator: 2}, -4, 4);
const data: RationalDistanceProblem = {
    kind: 'rational-line-relations',
    relation: 'distance',
    axis,
    start: makeSignedRationalLocation(axis, 5),
    end: makeSignedRationalLocation(axis, 1),
    forwardDifference: {numerator: -2, denominator: 1},
    reverseDifference: {numerator: 2, denominator: 1},
    distance: {numerator: 2, denominator: 1},
    context: {kind: 'temperature', unit: 'degrees-celsius', reference: 'celsius-zero'}
};

function payload<T extends 'rational-distance-rule-explanation' | 'rational-distance-context-problem'>(
    viewId: T, isSolutionView: boolean, problemData = data
): ViewRenderPayload<T> {
    return {
        viewId,
        problem: {type: 'arithmetic', data: problemData, labels: []},
        seed: 1,
        targetLabels: [],
        isSolutionView
    };
}

describe('distance between signed rational readings', () => {
    it('marks the endpoints and asks for both orders without performing the subtraction', () => {
        const question = renderToStaticMarkup(
            <RationalDistanceRuleExplanationCore payload={payload('rational-distance-rule-explanation', false)} />
        );
        expect(question.match(/data-role="rational-distance-point"/g)).toHaveLength(2);
        expect(question).toContain('data-role="rational-distance-segment"');
        expect(question).toContain('(1/2) − (-3/2) and (-3/2) − (1/2)');
        expect(question).toContain('equally far from 0');
        expect(question).not.toContain('data-role="rational-distance-rule-solution"');
    });

    it('compares exact signed differences and equal magnitudes in the explanation', () => {
        const solution = renderToStaticMarkup(
            <RationalDistanceRuleExplanationCore payload={payload('rational-distance-rule-explanation', true)} />
        );
        expect(solution).toContain('(1/2) − (-3/2) = +2');
        expect(solution).toContain('(-3/2) − (1/2) = -2');
        expect(solution).toContain('|2| = |-2| = 2');
        expect(solution).toContain('The segment has length 2 units');
    });

    it('supplies readings through the story and only marks them in the contextual solution', () => {
        const question = renderToStaticMarkup(
            <RationalDistanceContextProblemCore payload={payload('rational-distance-context-problem', false)} />
        );
        const solution = renderToStaticMarkup(
            <RationalDistanceContextProblemCore payload={payload('rational-distance-context-problem', true)} />
        );
        expect(question).toContain('weather station A measures 1/2 °C and weather station B measures -3/2 °C');
        expect(question).not.toContain('data-role="rational-distance-point"');
        expect(solution.match(/data-role="rational-distance-point"/g)).toHaveLength(2);
        expect(solution).toContain('(-3/2) − (1/2) = -2');
        expect(solution).toContain('The temperature difference is 2 °C');
    });

    it('rejects a distance that differs from either magnitude', () => {
        const invalid = {...data, distance: {numerator: 3, denominator: 1}};
        expect(() => renderToStaticMarkup(
            <RationalDistanceContextProblemCore payload={payload('rational-distance-context-problem', true, invalid)} />
        )).toThrow('same measurement scale');
    });
});
