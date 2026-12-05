import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import type {SignedDistributiveProductProblem} from '../../../../types/problems.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {SignedProductRuleDerivationCore} from './view.tsx';

const data: SignedDistributiveProductProblem = {
    kind: 'signed-distributive-products',
    unitExample: {
        first: {numerator: 1, denominator: 1}, second: {numerator: 1, denominator: 1},
        firstOpposite: {numerator: -1, denominator: 1}, secondOpposite: {numerator: -1, denominator: 1},
        positiveProduct: {numerator: 1, denominator: 1}, mixedProduct: {numerator: -1, denominator: 1},
        doubleNegativeProduct: {numerator: 1, denominator: 1}
    },
    rationalExample: {
        first: {numerator: 3, denominator: 2}, second: {numerator: 5, denominator: 3},
        firstOpposite: {numerator: -3, denominator: 2}, secondOpposite: {numerator: -5, denominator: 3},
        positiveProduct: {numerator: 5, denominator: 2}, mixedProduct: {numerator: -5, denominator: 2},
        doubleNegativeProduct: {numerator: 5, denominator: 2}
    }
};

function render(isSolutionView: boolean, problem = data): string {
    const payload: ViewRenderPayload<'signed-product-rule-derivation'> = {
        viewId: 'signed-product-rule-derivation', seed: 1, isSolutionView,
        targetLabels: [], problem: {type: 'arithmetic', data: problem, labels: []}
    };
    return renderToStaticMarkup(<SignedProductRuleDerivationCore payload={payload} />);
}

it('asks for both dependent unknowns while showing all three- and four-operand expressions', () => {
    const question = render(false);
    for (const role of ['mixed-factored', 'mixed-expanded', 'double-factored', 'double-expanded']) {
        expect(question.match(new RegExp(`data-role="${role}"`, 'g'))).toHaveLength(2);
    }
    expect(question).toContain('(1 + (−1)) × 1 = 0');
    expect(question).toContain('1 × 1 + (−1) × 1 = 0');
    expect(question).toContain('(−3/2) × (5/3 + (−5/3)) = 0');
    expect(question).toContain('(−3/2) × 5/3 + (−3/2) × (−5/3) = 0');
    expect(question).toContain('5/2 + m = 0');
    expect(question).toContain('m + n = 0');
    expect(question).toContain('(−1) × (−1) = n = □');
    expect(question).toContain('(−3/2) × (−5/3) = n = □');
    expect(question).not.toContain('(−1) × (−1) = 1');
    expect(question).not.toContain('(−3/2) × 5/3 = −5/2');
    expect(question).not.toContain('data-role="sign-rule"');
});

it('shows how the one-negative product determines the two-negative product, then states the rules', () => {
    const solution = render(true);
    expect(solution).toContain('1 + (−1) = 0');
    expect(solution).toContain('(−1) + 1 = 0');
    expect(solution).toContain('(−1) × (−1) = 1');
    expect(solution).toContain('5/2 + (−5/2) = 0');
    expect(solution).toContain('(−3/2) × 5/3 = −5/2');
    expect(solution).toContain('(−5/2) + 5/2 = 0');
    expect(solution).toContain('(−3/2) × (−5/3) = 5/2');
    expect(solution).toContain('one-negative product is the opposite of the positive product');
    expect(solution).toContain('Two negative factors give a positive product');
    expect(solution).not.toContain('□');
});

it('rejects an incorrect derivation instead of displaying it', () => {
    expect(() => render(true, {...data, unitExample: {...data.unitExample, mixedProduct: data.unitExample.positiveProduct}}))
        .toThrow(ViewValidationError);
});
