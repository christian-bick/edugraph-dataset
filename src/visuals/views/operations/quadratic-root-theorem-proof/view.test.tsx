import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import generator from '../../../../generators/algebra/quadratic-equations/generator.ts';
import {setSeed} from '../../../../lib/random.ts';
import {quadraticSpecialization} from '../../../../types/problem-guards/quadratic-equation.ts';
import {QuadraticRootTheoremProofTask} from './view.tsx';

it('uses the given specialization to distinguish repeated from distinct factors after proving the general case', () => {
    const general = generator.generate({relation: 'complex-factorization-theorem'}).data;
    const render = (a: number, b: number, c: number, answer: boolean) => renderToStaticMarkup(
        <QuadraticRootTheoremProofTask data={{...general, ...quadraticSpecialization(a, b, c)}} answer={answer}/>);
    expect(render(1, -4, 4, false)).not.toBe(render(1, 0, 4, false));
    expect(render(1, -4, 4, true)).toContain('Its two linear factors coincide.');
    expect(render(1, 0, 4, true)).toContain('Its two linear factors are distinct.');
});

it.each(['recognizable-square', 'negative-discriminant', 'function-product', 'function-vertex', 'general-parameters',
    'square-equivalence', 'discriminant-sign', 'factorable', 'isolated-square', 'even-normalized-linear',
    'nonsquare-discriminant', 'complex-factorization-theorem'] as const)('proves the symbolic theorem for every %s specialization', relation => {
    setSeed(203);
    const {data} = generator.generate({relation});
    const question = renderToStaticMarkup(<QuadraticRootTheoremProofTask data={data} answer={false}/>);
    const solution = renderToStaticMarkup(<QuadraticRootTheoremProofTask data={data} answer/>);
    expect(question).toContain('∈ ℂ');
    expect(question).toContain('Prove in words and equations');
    expect(question).not.toContain('Completing the square');
    expect(solution).toContain('Every complex number has a complex square root');
    expect(solution).toContain('If Δ ≠ 0');
    expect(solution).toContain('If Δ = 0');
    expect(solution).toContain('root has multiplicity 2');
    expect(solution).toContain('(' + data.symbol + ' − α)(' + data.symbol + ' − β)');
});
