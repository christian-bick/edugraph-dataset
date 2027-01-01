import {renderToStaticMarkup} from 'react-dom/server';
import {describe, expect, it} from 'vitest';
import {EquationMethodConstraintsGenerator} from '../../../generators/algebra/equation-method-constraints/generator.ts';
import {FunctionIntersectionsGenerator} from '../../../generators/algebra/function-intersections/generator.ts';
import {SingleVariableAffineEquationsGenerator} from '../../../generators/algebra/single-variable-affine-equations/generator.ts';
import {setSeed} from '../../../lib/random.ts';
import type {ViewRenderPayload} from '../../../types/ml-engine.ts';
import type {ViewTypeMap} from '../../../types/problems.ts';
import {AffineEquationToolStepsCore} from './affine-equation-tool-steps/view.tsx';
import {EquationIntersectionsCore} from './equation-intersections/view.tsx';
import {EquationMethodChoiceCore} from './equation-method-choice/view.tsx';
import {EquationTrialsCore} from './equation-trials/view.tsx';
import {equationNumber} from './linear-equation-method-rendering.tsx';

const paired = new FunctionIntersectionsGenerator();
const compare = new EquationMethodConstraintsGenerator();
const affine = new SingleVariableAffineEquationsGenerator();

function payload<V extends keyof ViewTypeMap>(viewId: V, data: ViewTypeMap[V], isSolutionView: boolean): ViewRenderPayload<V> {
    return {viewId, targetLabels: [], seed: 1, isSolutionView, problem: {type: 'arithmetic', data, labels: []}};
}

describe('linear equation method leaves', () => {
    it.each([false, true])('shows blank trials and exact refinement, spreadsheet=%s', spreadsheet => {
        const {data} = paired.generate({profile: 'exact-trials'});
        const render = (solved: boolean) => renderToStaticMarkup(<EquationTrialsCore config={{spreadsheet}}
            payload={payload('equation-trials', data, solved)} />);
        const question = render(false), solution = render(true);
        expect(question.match(/aria-label="Blank entry"/g)).toHaveLength(9);
        expect(question).not.toContain('matching-trial');
        expect(solution).toContain('matching-trial');
        expect(solution).toContain(equationNumber(data.roots[0]!.point.x));
        expect(question.includes('using the input in A2')).toBe(spreadsheet);
        expect(solution.includes('spreadsheet-formulas')).toBe(spreadsheet);
        if (spreadsheet) expect(solution).toContain('Row 5 gives the halfway trial');
    });

    it.each([false, true])('gives blank shared axes and plots the exact check, digital=%s', digital => {
        const {data} = paired.generate({profile: 'exact-graph'});
        const render = (solved: boolean) => renderToStaticMarkup(<EquationIntersectionsCore config={{digital}}
            payload={payload('equation-intersections', data, solved)} />);
        const question = render(false), solution = render(true);
        expect(question).toContain('Cartesian coordinate plane with equally scaled axes');
        expect(question).not.toContain('Graph of the left side');
        expect(question).not.toContain('exact-intersection');
        expect(solution).toContain('Graph of the left side');
        expect(solution).toContain('Graph of the right side');
        expect(solution).toContain('exact-intersection');
        expect(solution).toContain('graph-intersection-check');
        expect(solution).toContain(`(${equationNumber(data.roots[0]!.point.x)}, ${equationNumber(data.roots[0]!.point.y)})`);
        for (const html of [question, solution]) {
            expect(html.includes('data-role="graphing-tool"')).toBe(digital);
            expect(html.includes('Plot 1 rule')).toBe(digital);
            expect(html.includes('Plot 2 rule')).toBe(digital);
            expect(html.includes('Intersection (x, y)')).toBe(digital);
            expect(html).not.toMatch(/<(form|button|input|select)\b/);
        }
    });

    it('uses the available accuracy and candidate values to derive both recommendations', () => {
        const witnessed = new Set<string>();
        for (let seed = 0; seed < 40 && witnessed.size < 2; seed++) {
            setSeed(seed);
            const {data} = compare.generate({});
            const method = data.exactRoot.denominator === 1 ? 'trial' : 'algebra';
            if (witnessed.has(method)) continue;
            const render = (solved: boolean) => renderToStaticMarkup(<EquationMethodChoiceCore
                payload={payload('equation-method-choice', data, solved)} />);
            const question = render(false), solution = render(true);
            expect(question).toContain('Give the exact value');
            expect(question).toContain('grid line every');
            expect(question).not.toContain('method-recommendation');
            expect(solution).toContain(`${method}-method-recommendation`);
            expect(solution).toContain(method === 'trial' ? 'short list' : 'None of the available trials reaches equality');
            witnessed.add(method);
        }
        expect(witnessed).toEqual(new Set(['trial', 'algebra']));
    });

    it('shows missing command and equality, then preserves both sides and checks one- and two-sided equations', () => {
        const shapes = new Set<string>();
        for (let seed = 0; seed < 40 && shapes.size < 2; seed++) {
            setSeed(seed);
            const {data} = affine.generate({profile: 'reason', shape: 'unrestricted', rewrite: 'none'});
            if (shapes.has(data.shape)) continue;
            const render = (solved: boolean) => renderToStaticMarkup(<AffineEquationToolStepsCore
                payload={payload('affine-equation-tool-steps', data, solved)} />);
            const question = render(false), solution = render(true);
            expect(question).toContain('Missing command');
            expect(question).toContain('Missing resulting equality');
            expect(question).not.toContain('completed-tool-step');
            expect(solution.match(/data-role="completed-tool-step"/g)).toHaveLength(data.reductions.length);
            expect(solution).toContain('divide_both(');
            expect(solution).toContain('Every command preserves the solutions');
            expect(solution).toContain('Substitute');
            shapes.add(data.shape);
        }
        expect(shapes).toEqual(new Set(['both', 'one']));
    });

    it('rejects legacy numerical approximations and invalid comparison or tool evidence', () => {
        const {data} = paired.generate({profile: 'approximation'});
        expect(() => renderToStaticMarkup(<EquationTrialsCore config={{spreadsheet: false}}
            payload={payload('equation-trials', data, false)} />)).toThrow('exact half-grid intersection');
        const comparison = compare.generate({}).data;
        expect(() => renderToStaticMarkup(<EquationMethodChoiceCore payload={payload('equation-method-choice',
            {...comparison, trials: [1, 1, 1]}, false)} />)).toThrow('bounded trial and graph setup');
        const equation = affine.generate({profile: 'classify', shape: 'both', rewrite: 'none'}).data;
        expect(() => renderToStaticMarkup(<AffineEquationToolStepsCore
            payload={payload('affine-equation-tool-steps', equation, false)} />)).toThrow('unique solution');
    });
});
