import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import generator from '../../../generators/algebra/polynomial-forms/generator.ts';
import {setSeed} from '../../../lib/random.ts';
import {PolynomialIdentityConsequence, PolynomialIdentityProof} from './polynomial-identity-display.tsx';
import {FactoredPolynomialZerosCore} from './factored-polynomial-zeros/view.tsx';

it.each(['factored', 'identity', 'specialized-identity', 'structural-product', 'difference-of-squares', 'binomial-square'] as const)(
    'renders the whole %s profile in each leaf and withholds its answer in question mode', source => {
        const {data} = generator.generate({source});
        for (const answer of [false, true]) {
            const proof = renderToStaticMarkup(<PolynomialIdentityProof data={data} answer={answer}/>);
            expect(proof).toContain('every real');
            expect(proof.includes('data-role="proof"')).toBe(answer);
            const consequence = renderToStaticMarkup(<PolynomialIdentityConsequence data={data} answer={answer}/>);
            expect(consequence.includes('Substitute')).toBe(source === 'specialized-identity');
            expect(consequence.includes('data-role="consequence"')).toBe(answer);
            const zeros = renderToStaticMarkup(<FactoredPolynomialZerosCore payload={{viewId: 'factored-polynomial-zeros',
                isSolutionView: answer, seed: 1, targetLabels: [], problem: {type: 'arithmetic', data, labels: []}}}/>);
            expect(zeros.includes('data-role="real-zeros"')).toBe(answer);
        }
    }
);

it('shows specific integer values and distinguishes perfect squares from divisibility', () => {
    const consequences = new Set<string>();
    for (let i = 0; i < 30; i++) {
        setSeed(997 * i + 189);
        const {data} = generator.generate({source: 'specialized-identity'});
        const {kind, specialization} = data.integerConsequence;
        consequences.add(kind);
        const solution = renderToStaticMarkup(<PolynomialIdentityConsequence data={data} answer/>);
        expect(solution).toContain(kind === 'perfect-square' ? 'is the square of' : 'with integer quotient');
        expect(solution).toContain(String(specialization!.value).replace('-', '−'));
        const invalid = {...data, integerConsequence: {...data.integerConsequence, specialization: {...specialization!, value: 123456}}};
        expect(() => renderToStaticMarkup(<PolynomialIdentityProof data={invalid} answer/>)).toThrow('verified polynomial identity');
    }
    expect(consequences).toEqual(new Set(['factor-divisibility', 'perfect-square']));
});
