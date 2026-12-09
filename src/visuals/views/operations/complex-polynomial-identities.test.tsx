import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import {complexIdentityFamilies, complexPolynomialIdentity} from '../../../types/problem-guards/complex-polynomial-identity.ts';
import {ComplexPolynomialIdentityRewriteTask, FundamentalTheoremStatementTask} from './complex-polynomial-identities.tsx';

it.each(complexIdentityFamilies)('supports both leaf identities for a complete %s example', family => {
    for (const [h, b, a] of [[0, 2, 1], [-2, 4, -1], [1, -2, 3]] as const) {
        const data = complexPolynomialIdentity(family, h, b, a);
        for (const answer of [false, true]) {
            const rewrite = renderToStaticMarkup(<ComplexPolynomialIdentityRewriteTask data={data} answer={answer}/>);
            expect(rewrite).toContain('x ∈ ℂ');
            expect(rewrite.includes('The identity holds for every complex x.')).toBe(answer);
            expect(rewrite.includes('Worked answer')).toBe(answer);
            const statement = renderToStaticMarkup(<FundamentalTheoremStatementTask data={data} answer={answer}/>);
            expect(statement).toContain('degree-' + data.degree);
            expect(statement).toContain('the general theorem for every nonconstant polynomial');
            expect(statement.includes('exactly n roots counted with multiplicity')).toBe(answer);
            if (family === 'sum-of-cubes') expect(statement).toContain('√3');
            if (answer && family === 'binomial-square') expect(statement).toContain('root of multiplicity two');
        }
    }
});

it('prints the named complex factorization without giving the factors away in the question', () => {
    const data = complexPolynomialIdentity('difference-of-squares', 0, 2, 1);
    const given = renderToStaticMarkup(<ComplexPolynomialIdentityRewriteTask data={data} answer={false}/>);
    const solved = renderToStaticMarkup(<ComplexPolynomialIdentityRewriteTask data={data} answer/>);
    expect(given).toContain('x² + 4');
    expect(given).not.toContain('(x + 2i)(x − 2i)');
    expect(solved).toContain('x² + 4 = (x + 2i)(x − 2i)');
    expect(() => renderToStaticMarkup(<FundamentalTheoremStatementTask data={{...data, roots: []}} answer/>)).toThrow('complete linear factors');
});
