import {renderToStaticMarkup} from 'react-dom/server';
import {describe, expect, it} from 'vitest';
import {buildExactNumericCalculation} from '../../../../generators/arithmetic/exact-numeric-calculation-helpers.ts';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import type {ExactNumericExpressionConstraints, ExactNumericalExpressionNode, RationalPropertyRelationProblem} from '../../../../types/problems.ts';
import {RationalMultistepStrategyStoryCore} from '../rational-multistep-strategy-story/view.tsx';
import {RationalPropertyStrategyCore} from './view.tsx';

const policy: ExactNumericExpressionConstraints = {
    domain: 'rational',
    maximumAbsoluteValue: {numerator: 100, denominator: 1},
    maximumNodes: 10,
    maximumDepth: 5,
    maximumExponent: 0
};

function integer(id: string, value: number): Extract<ExactNumericalExpressionNode, {kind: 'number'}> {
    return {id, kind: 'number', value: {numerator: value, denominator: 1}, notation: {kind: 'integer', numeral: String(value)}};
}

const first = integer('first', 2);
const second = integer('second', -3);
const additive: RationalPropertyRelationProblem = {
    kind: 'rational-property-relations',
    original: buildExactNumericCalculation({id: 'add', kind: 'binary', operation: 'addition', left: first, right: second}, policy),
    rewrites: [{reason: 'commutative', calculation: buildExactNumericCalculation(
        {id: 'add', kind: 'binary', operation: 'addition', left: second, right: first}, policy
    )}],
    continuation: {adjustment: integer('adjustment', -5), result: {numerator: -6, denominator: 1}}
};

type ViewId = 'rational-property-strategy' | 'rational-multistep-strategy-story';

function payload<T extends ViewId>(viewId: T, isSolutionView: boolean, data = additive): ViewRenderPayload<T> {
    return {viewId, isSolutionView, problem: {type: 'arithmetic', data, labels: []}, targetLabels: [], seed: 1};
}

describe('rational property strategy views', () => {
    it('shows the original expression and separate adjustment without revealing a law or answer', () => {
        const question = renderToStaticMarkup(<RationalPropertyStrategyCore payload={payload('rational-property-strategy', false)} />);
        expect(question).toContain('Choose a property');
        expect(question).toContain('data-role="rational-property-expression"');
        expect(question).toContain('data-role="rational-property-adjustment"');
        expect(question).toContain('(-3)');
        expect(question).toContain('(-5)');
        expect(question).not.toContain('commutative');
        expect(question).not.toContain('data-role="rational-property-solution"');
    });

    it('names the property and shows exact results for both steps', () => {
        const solution = renderToStaticMarkup(<RationalPropertyStrategyCore payload={payload('rational-property-strategy', true)} />);
        expect(solution).toContain('Use the commutative property to change the order.');
        expect(solution).toContain('data-role="rational-property-rewrite"');
        expect(solution).toContain('The expression equals -1.');
        expect(solution).toContain(' = -6.');
    });

    it('uses the exact inverse identity to justify a division rewrite', () => {
        const six = integer('six', 6);
        const reciprocal = {id: 'reciprocal', kind: 'number', value: {numerator: -1, denominator: 3},
            notation: {kind: 'fraction', numerator: -1, denominator: 3}} as const;
        const problem: RationalPropertyRelationProblem = {
            kind: 'rational-property-relations',
            original: buildExactNumericCalculation({id: 'divide', kind: 'binary', operation: 'division', left: six, right: second}, policy),
            rewrites: [{reason: 'multiply-reciprocal', calculation: buildExactNumericCalculation(
                {id: 'multiply', kind: 'binary', operation: 'multiplication', left: six, right: reciprocal}, policy
            )}],
            inverse: {operation: 'multiplication', operand: second.value, value: reciprocal.value}
        };
        const solution = renderToStaticMarkup(<RationalPropertyStrategyCore payload={payload('rational-property-strategy', true, problem)} />);
        expect(solution).toContain('(-3) × (-1/3) = 1.');
        expect(solution).toContain('Replace division by multiplication by the reciprocal.');
        expect(solution).toContain('The expression equals -2.');
        expect(solution).not.toContain('data-role="rational-property-adjustment"');
    });

    it('presents the signed adjustment only as an essential narrative premise in the question', () => {
        const question = renderToStaticMarkup(
            <RationalMultistepStrategyStoryCore payload={payload('rational-multistep-strategy-story', false)} />
        );
        const solution = renderToStaticMarkup(
            <RationalMultistepStrategyStoryCore payload={payload('rational-multistep-strategy-story', true)} />
        );
        expect(question).toContain('the player loses 5 points.');
        expect(question).toContain('data-role="rational-property-expression"');
        expect(question).not.toContain('data-literal-notation="-5"');
        expect(question).not.toContain('commutative');
        expect(solution).toContain('Apply the change from the last round to the running score.');
        expect(solution).toContain('data-literal-notation="-5"');
        expect(solution).toContain(' = -6 points.');
    });

    it('keeps exact decimal results in base-ten notation', () => {
        const adjustment = {
            id: 'half', kind: 'number', value: {numerator: 1, denominator: 2},
            notation: {kind: 'decimal', coefficient: 5, scale: 1, numeral: '0.5'}
        } as const;
        const problem = {...additive, continuation: {adjustment, result: {numerator: -1, denominator: 2}}};
        const solution = renderToStaticMarkup(<RationalPropertyStrategyCore payload={payload('rational-property-strategy', true, problem)} />);
        expect(solution).toContain('The expression equals -1.0.');
        expect(solution).toContain(' = -0.5.');
    });
});
