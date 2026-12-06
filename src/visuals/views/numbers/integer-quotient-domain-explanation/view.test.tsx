import {renderToStaticMarkup} from 'react-dom/server';
import {describe, expect, it} from 'vitest';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import type {IntegerQuotientRelationProblem} from '../../../../types/problems.ts';
import {IntegerQuotientDomainExplanationCore} from './view.tsx';

const unsigned: IntegerQuotientRelationProblem = {
    kind: 'integer-quotient-relations',
    relation: 'quotient-domain',
    integer: {dividend: 8, divisor: 4, value: {numerator: 2, denominator: 1}},
    noninteger: {dividend: 4, divisor: 6, value: {numerator: 2, denominator: 3}},
    zeroDividend: {dividend: 0, divisor: 4, value: {numerator: 0, denominator: 1}},
    zeroDivisor: {dividend: 5, divisor: 0}
};

function render(isSolutionView: boolean, data: IntegerQuotientRelationProblem = unsigned) {
    const payload: ViewRenderPayload<'integer-quotient-domain-explanation'> = {
        viewId: 'integer-quotient-domain-explanation', isSolutionView,
        problem: {type: 'arithmetic', data, labels: []}, targetLabels: [], seed: 1
    };
    return renderToStaticMarkup(<IntegerQuotientDomainExplanationCore payload={payload} />);
}

describe('integer quotient domain explanation', () => {
    it('shows the four ratios and leaves their classification and domain condition to the learner', () => {
        const question = render(false);
        expect(question.match(/data-role="integer-quotient-given"/g)).toHaveLength(4);
        expect(question.match(/>0<\/span>/g)).toHaveLength(2);
        expect(question).not.toContain('data-role="integer-quotient-result"');
        expect(question).not.toContain('data-role="integer-quotient-domain-rule"');
        expect(question).toContain('When does a ratio of two integers represent a rational number?');
    });

    it('distinguishes zero from undefined and identifies every defined quotient as rational', () => {
        const solution = render(true);
        expect(solution.match(/data-role="integer-quotient-result"/g)).toHaveLength(4);
        expect(solution.match(/Integer and rational/g)).toHaveLength(2);
        expect(solution).toContain('Rational but not an integer');
        expect(solution).toContain('>2/3</span>');
        expect(solution).toContain('Undefined');
        expect(solution).toContain('Zero times the nonzero divisor equals the dividend, 0.');
        expect(solution).toContain('No number times 0 equals the nonzero dividend.');
        expect(solution).toContain('<i>q</i> ≠ 0.');
        expect(solution).not.toContain('−');
    });

    it('keeps negative integer operands and exact negative results in the signed profile', () => {
        const signed: IntegerQuotientRelationProblem = {...unsigned,
            noninteger: {dividend: 4, divisor: -6, value: {numerator: -2, denominator: 3}}};
        expect(render(false, signed)).toContain('>−6</span>');
        expect(render(true, signed)).toContain('>−2/3</span>');
    });
});
