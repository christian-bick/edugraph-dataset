import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import {affineScalar} from '../../../../types/problem-guards/algebra-affine.ts';
import {ApplyNaturalExponentialInverseLawsCore} from './view.tsx';

it.each([[-3n, 2n], [0n, 1n], [5n, 2n]])('applies both inverse identities with exponent %i/%i', (numerator, denominator) => {
    const data = {kind: 'natural-exponential-inverse-pair' as const,
        logarithmAfterExponential: affineScalar(numerator, denominator),
        exponentialAfterLogarithm: affineScalar(5n, 3n)};
    const render = (isSolutionView: boolean) => renderToStaticMarkup(<ApplyNaturalExponentialInverseLawsCore payload={{
        problem: {type: 'arithmetic', data, labels: []}, viewId: 'apply-natural-exponential-inverse-laws',
        targetLabels: [], seed: 1, isSolutionView
    }} />);
    const q = render(false), s = render(true);
    expect(q).toContain('ln(');
    expect(q).toContain('e<sup>');
    expect(q.match(/= _____/g)).toHaveLength(2);
    expect(q).not.toContain('natural-composition-domains');
    expect(s).toContain('natural-composition-domains');
    expect(s).toContain('defined for all real t');
    expect(s).toContain('u &gt; 0');
    expect(s).toContain('= 5/3');
    expect(s).not.toContain('= _____');
});
