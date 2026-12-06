import {renderToStaticMarkup} from 'react-dom/server';
import {describe, expect, it} from 'vitest';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import type {IntegerQuotientRelationProblem} from '../../../../types/problems.ts';
import {QuotientSignExplanationCore} from './view.tsx';

const data: IntegerQuotientRelationProblem = {
    kind: 'integer-quotient-relations',
    relation: 'relocate-sign',
    dividend: 6,
    divisor: 4,
    positiveQuotient: {numerator: 3, denominator: 2},
    negativeQuotient: {numerator: -3, denominator: 2}
};

function render(isSolutionView: boolean, problemData: IntegerQuotientRelationProblem = data) {
    const payload: ViewRenderPayload<'quotient-sign-explanation'> = {
        viewId: 'quotient-sign-explanation', isSolutionView,
        problem: {type: 'arithmetic', data: problemData, labels: []}, targetLabels: [], seed: 1
    };
    return renderToStaticMarkup(<QuotientSignExplanationCore payload={payload} />);
}

describe('quotient sign explanation', () => {
    it('shows one minus in three locations plus the two-minus case without resolving any quotient', () => {
        const question = render(false);
        expect(question.match(/data-role="quotient-sign-given"/g)).toHaveLength(4);
        expect(question).toContain('>−(</span>');
        expect(question.match(/>−6<\/span>/g)).toHaveLength(2);
        expect(question.match(/>−4<\/span>/g)).toHaveLength(2);
        expect(question).not.toContain('3/2');
        expect(question).not.toContain('data-role="quotient-single-negative"');
    });

    it('moves a denominator sign by a common nonzero factor and contrasts the exact two-minus quotient', () => {
        const solution = render(true);
        expect(solution).toContain('data-role="quotient-relocate-denominator"');
        expect(solution).toContain('>6 × (−1)</span>');
        expect(solution).toContain('>(−4) × (−1)</span>');
        expect(solution).toContain('data-role="quotient-single-negative"');
        expect(solution).toContain('>−3/2</strong>');
        expect(solution).toContain('data-role="quotient-double-negative"');
        expect(solution).toContain('>3/2</strong>');
    });

    it('rejects a payload whose normalized negative quotient contradicts the raw integer ratio', () => {
        expect(() => render(true, {...data, negativeQuotient: {numerator: -5, denominator: 2}}))
            .toThrow('exact opposite quotient values');
    });
});
