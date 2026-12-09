import {renderToStaticMarkup} from 'react-dom/server';
import {describe, expect, it} from 'vitest';
import {MatrixProductLawsGenerator} from '../../../generators/algebra/matrix-product-laws/generator.ts';
import {setSeed} from '../../../lib/random.ts';
import type {MatrixProductLawProblem} from '../../../types/problems.ts';
import {MatrixProductLawExplainCore} from './matrix-product-law-explain/view.tsx';
import {MatrixProductOrderRefuteCore} from './matrix-product-order-refute/view.tsx';

const generator = new MatrixProductLawsGenerator();
function render(data: MatrixProductLawProblem, isSolutionView: boolean, refute: boolean) {
    const props = {isSolutionView, seed: 1, targetLabels: [], problem: {type: 'arithmetic' as const, data, labels: []}};
    return refute ? renderToStaticMarkup(<MatrixProductOrderRefuteCore payload={{...props, viewId: 'matrix-product-order-refute'}}/>)
        : renderToStaticMarkup(<MatrixProductLawExplainCore payload={{...props, viewId: 'matrix-product-law-explain'}}/>);
}
describe('matrix product identities and counterexamples', () => {
    it.each(['refutation', 'associativity', 'distributivity'] as const)('renders both tasks for every %s producer draw', profile => {
        for (let seed = 0; seed < 12; seed++) {
            setSeed(seed);
            const {data} = generator.generate({profile});
            const counterQ = render(data, false, true), counterA = render(data, true, true);
            const lawQ = render(data, false, false), lawA = render(data, true, false);
            expect(counterQ).toContain('write a counterexample argument');
            expect(counterQ).not.toContain('aria-label="AB"');
            expect(counterA).toContain('aria-label="AB"');
            expect(counterA).toContain('aria-label="BA"');
            expect(counterA).toContain(`At row ${data.mismatch.row + 1}, column ${data.mismatch.column + 1}`);
            expect(counterA).toContain('refutes the claim that every pair commutes');
            expect(lawQ).not.toContain('data-role="matrix-law"');
            expect(lawA).toContain(data.identity.kind === 'associativity' ? '(AB)C = A(BC)'
                : data.identity.kind === 'left-distributivity' ? 'A(B + C) = AB + AC' : '(A + B)C = AC + BC');
        }
    });
    it('rejects false product evidence before displaying either task', () => {
        const {data} = generator.generate({profile: 'refutation'});
        const wrong = {...data, ba: data.ab};
        expect(() => render(wrong, false, true)).toThrow('law evidence');
        expect(() => render(wrong, true, false)).toThrow('law evidence');
    });
});
