import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import {FunctionIntersectionsGenerator} from '../../../generators/algebra/function-intersections/generator.ts';
import {QuadraticEquationMethodConstraintsGenerator} from '../../../generators/algebra/quadratic-equation-method-constraints/generator.ts';
import {setSeed} from '../../../lib/random.ts';
import type {ViewRenderPayload} from '../../../types/ml-engine.ts';
import type {ViewTypeMap} from '../../../types/problems.ts';
import {parsePolynomialInput, polynomialInputText} from './equation-polynomial-input.ts';
import {EquationIntersectionsCore} from './equation-intersections/view.tsx';
import {EquationMethodChoiceCore} from './equation-method-choice/view.tsx';
import {EquationTrialsCore} from './equation-trials/view.tsx';

const paired = new FunctionIntersectionsGenerator();
const compare = new QuadraticEquationMethodConstraintsGenerator();
function payload<V extends keyof ViewTypeMap>(viewId: V, data: ViewTypeMap[V], isSolutionView: boolean): ViewRenderPayload<V> {
    return {viewId, targetLabels: [], seed: 1, isSolutionView, problem: {type: 'arithmetic', data, labels: []}};
}

it.each([false, true])('shows every exact refined trial for crossings and tangencies, spreadsheet=%s', spreadsheet => {
    const witnessed = new Set<number>();
    for (let seed = 0; seed < 24 && witnessed.size < 2; seed++) {
        setSeed(seed);
        const {data} = paired.generate({profile: 'exact-quadratic-trials'});
        if (witnessed.has(data.roots.length)) continue;
        const render = (solved: boolean) => renderToStaticMarkup(<EquationTrialsCore config={{spreadsheet}}
            payload={payload('equation-trials', data, solved)} />);
        const q = render(false), s = render(true);
        expect(q).not.toContain('matching-quadratic-trial');
        expect(s.match(/data-role="matching-quadratic-trial"/g)).toHaveLength(data.roots.length);
        expect(s.match(/data-role="quadratic-substitution"/g)).toHaveLength(data.roots.length);
        expect(q.includes('quadratic-trial-worksheet')).toBe(spreadsheet);
        expect(s.includes('in row 5')).toBe(spreadsheet);
        witnessed.add(data.roots.length);
    }
    expect(witnessed).toEqual(new Set([1, 2]));
});

it.each([false, true])('graphs both sides and marks every precise crossing or tangency, digital=%s', digital => {
    const witnessed = new Set<number>();
    for (let seed = 0; seed < 24 && witnessed.size < 2; seed++) {
        setSeed(seed);
        const {data} = paired.generate({profile: 'exact-quadratic-graph'});
        if (witnessed.has(data.roots.length)) continue;
        const render = (solved: boolean) => renderToStaticMarkup(<EquationIntersectionsCore config={{digital}}
            payload={payload('equation-intersections', data, solved)} />);
        const q = render(false), s = render(true);
        expect(q).not.toContain('quadratic-plot-curve');
        expect(s.match(/data-role="quadratic-plot-curve"/g)).toHaveLength(2);
        expect(s.match(/data-role="quadratic-intersection"/g)).toHaveLength(data.roots.length);
        expect(s).toContain(`data-manner="${data.roots[0]!.manner}"`);
        expect(s.match(/data-role="quadratic-substitution"/g)).toHaveLength(data.roots.length);
        expect(q.includes('quadratic-graphing-tool')).toBe(digital);
        expect(s.includes('quadratic-plot-output')).toBe(digital);
        witnessed.add(data.roots.length);
    }
    expect(witnessed).toEqual(new Set([1, 2]));
});

it('compares available trials, graph resolution and exact algebra for both quadratic cases', () => {
    const witnessed = new Set<string>();
    for (let seed = 0; seed < 24 && witnessed.size < 2; seed++) {
        setSeed(seed);
        const {data} = compare.generate({});
        if (witnessed.has(data.roots.kind)) continue;
        const render = (solved: boolean) => renderToStaticMarkup(<EquationMethodChoiceCore
            payload={payload('equation-method-choice', data, solved)} />);
        const q = render(false), s = render(true);
        expect(q).toContain('Give all exact solutions');
        expect(q).not.toMatch(/quadratic-(trial|algebra)-method/);
        expect(s).toContain(data.roots.kind === 'integer-pair' ? 'quadratic-trial-method' : 'quadratic-algebra-method');
        expect(s).toContain(data.roots.kind === 'integer-pair' ? 'short list' : 'Graph readings give estimates');
        witnessed.add(data.roots.kind);
    }
    expect(witnessed).toEqual(new Set(['integer-pair', 'irrational-pair']));
});

it('round trips expanded formulas, accepts equivalent notation, and rejects other addresses or invalid terms', () => {
    const rule = {square: 1, slope: -3, intercept: 3.25};
    expect(parsePolynomialInput(polynomialInputText(rule, 'A2'), 'A2')).toEqual(rule);
    expect(parsePolynomialInput(polynomialInputText(rule, 'x'), 'x')).toEqual(rule);
    expect(parsePolynomialInput('y = x² − 3x + 3.25', 'x')).toEqual(rule);
    expect(parsePolynomialInput('=a2^2-3*a2+3.25', 'A2')).toEqual(rule);
    for (const invalid of ['=B2', '=A3', '=A2^3', '=A2++2', '=*A2', '=2/A2', '=1e+20']) {
        expect(parsePolynomialInput(invalid, 'A2')).toBeUndefined();
    }
});
