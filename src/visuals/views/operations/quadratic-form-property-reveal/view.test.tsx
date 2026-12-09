import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import generator from '../../../../generators/algebra/quadratic-equations/generator.ts';
import {quadraticSpecialization} from '../../../../types/problem-guards/quadratic-equation.ts';
import {QuadraticFormPropertyRevealCore} from './view.tsx';

it.each(['square-equivalence', 'general-parameters', 'recognizable-square', 'isolated-square', 'even-normalized-linear',
    'nonsquare-discriminant', 'factorable', 'discriminant-sign', 'negative-discriminant', 'function-vertex', 'function-product'] as const)(
    'projects both modes from every %s specialization', relation => {
        const {data} = generator.generate({relation});
        for (const answer of [false, true]) {
            const html = renderToStaticMarkup(<QuadraticFormPropertyRevealCore data={data} answer={answer}/>);
            expect(html.includes('data-role="solution"')).toBe(answer);
            expect(html).toContain('all real numbers');
        }
    }
);

it('shows each factor and counts a repeated root once', () => {
    const {data} = generator.generate({relation: 'function-product'});
    const repeated = {...data, symbol: 'x' as const, ...quadraticSpecialization(2, -12, 18)};
    const q = renderToStaticMarkup(<QuadraticFormPropertyRevealCore data={repeated} answer={false}/>);
    expect(q).not.toContain('real zero set');
    const answer = renderToStaticMarkup(<QuadraticFormPropertyRevealCore data={repeated} answer/>);
    expect(answer).toContain('2(x − 3)²');
    expect(answer).toContain('(x − 3) = 0 gives x = 3');
    expect(answer).toContain('The real zero set is {3}');
    expect(answer).toContain('one distinct zero');
});

it.each([[2, -12, 23, 'minimum', 5], [-2, 12, -23, 'maximum', -5]] as const)(
    'distinguishes the extremal input from the output for leading coefficient %d', (a, b, c, type, k) => {
        const {data} = generator.generate({relation: 'function-vertex'});
        const fixed = {...data, symbol: 'x' as const, ...quadraticSpecialization(a, b, c)};
        const answer = renderToStaticMarkup(<QuadraticFormPropertyRevealCore data={fixed} answer/>);
        expect(answer).toContain(type + ' output is ' + String(k).replace('-', '−') + ' at input 3');
        expect(answer).toContain('(x − 3)²');
    }
);
