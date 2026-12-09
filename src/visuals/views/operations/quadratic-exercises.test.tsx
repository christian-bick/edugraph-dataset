import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import generator from '../../../generators/algebra/quadratic-equations/generator.ts';
import {setSeed} from '../../../lib/random.ts';
import {quadraticSpecialization} from '../../../types/problem-guards/quadratic-equation.ts';
import {QuadraticComplexRoots, QuadraticFormulaDerivation, QuadraticMethodSolve, QuadraticRootClassification, QuadraticSquareForm} from './quadratic-exercises.tsx';
import {rootEntries} from './quadratic-display.tsx';

it('makes the decisive completed-square check depend on the displayed equation', () => {
    const general = generator.generate({relation: 'general-parameters'}).data;
    const render = (a: number, b: number, c: number, answer: boolean) => renderToStaticMarkup(
        <QuadraticFormulaDerivation data={{...general, ...quadraticSpecialization(a, b, c)}} answer={answer}/>);
    expect(render(1, 4, -5, false)).not.toBe(render(2, -12, 36, false));
    expect(render(1, 4, -5, true)).toContain(' = 36.');
    expect(render(2, -12, 36, true)).toContain(' = −144.');
});

it.each(['square-equivalence', 'general-parameters', 'recognizable-square', 'isolated-square', 'even-normalized-linear',
    'nonsquare-discriminant', 'factorable', 'discriminant-sign', 'negative-discriminant'] as const)(
    'renders each leaf in both modes for a complete %s specialization', relation => {
        setSeed(4684);
        const {data} = generator.generate({relation});
        for (const answer of [false, true]) {
            const caseProps = {data, answer};
            const renders = [<QuadraticSquareForm {...caseProps}/>, <QuadraticFormulaDerivation {...caseProps}/>,
                <QuadraticMethodSolve {...caseProps} work="calculation"/>, <QuadraticMethodSolve {...caseProps} work="inference"/>,
                <QuadraticRootClassification {...caseProps}/>, <QuadraticComplexRoots {...caseProps}/>];
            for (const view of renders) expect(renderToStaticMarkup(view).includes('data-role="solution"')).toBe(answer);
        }
    }
);

it.each([
    ['recognizable-square', 'right side is a familiar perfect square'],
    ['isolated-square', 'already isolated'],
    ['even-normalized-linear', 'integer half'],
    ['nonsquare-discriminant', 'quadratic formula applies directly'],
    ['factorable', 'factor']
] as const)('shows mathematical evidence for selecting the %s method', (relation, evidence) => {
    const {data} = generator.generate({relation});
    const answer = renderToStaticMarkup(<QuadraticMethodSolve data={data} work="calculation" answer/>);
    expect(answer).toContain(evidence);
    expect(answer).toContain('real solution set');
});

it('gives both rectangular conjugates and the three real-discriminant classifications', () => {
    const base = generator.generate({relation: 'discriminant-sign'}).data;
    for (const [coefficients, description] of [[[2, -8, 26], 'negative'], [[1, -6, 9], 'zero'], [[1, 0, -5], 'positive']] as const) {
        const [a, b, c] = coefficients;
        const data = {...base, ...quadraticSpecialization(a, b, c)};
        const classification = renderToStaticMarkup(<QuadraticRootClassification data={data} answer/>);
        expect(classification).toContain('discriminant is ' + description);
        expect(renderToStaticMarkup(<QuadraticRootClassification data={data} answer={false}/>)).not.toContain('discriminant is ' + description);
        const solution = renderToStaticMarkup(<QuadraticComplexRoots data={data} answer/>);
        for (const root of rootEntries(data, true)) expect(solution).toContain(root);
    }
    const nonreal = {...base, ...quadraticSpecialization(2, -8, 26)};
    expect(rootEntries(nonreal, true)).toEqual(['2 − 3i', '2 + 3i']);
    const imaginary = {...base, ...quadraticSpecialization(1, 0, 1)};
    expect(rootEntries(imaginary, true)).toEqual(['−i', 'i']);
});

it('derives the formula for arbitrary complex coefficients and handles both square-root branches', () => {
    const data = generator.generate({relation: 'general-parameters'}).data;
    const question = renderToStaticMarkup(<QuadraticFormulaDerivation data={data} answer={false}/>);
    expect(question).toContain('arbitrary complex numbers');
    expect(question).not.toContain('±');
    const proof = renderToStaticMarkup(<QuadraticFormulaDerivation data={data} answer/>);
    expect(proof).toContain('Choose a complex square root');
    expect(proof).toContain('The two signs coincide');
    expect(proof).toContain('± √(');
    expect(() => renderToStaticMarkup(<QuadraticSquareForm data={{...data, discriminant: 12345}} answer/>))
        .toThrow('consistent quadratic');
});
