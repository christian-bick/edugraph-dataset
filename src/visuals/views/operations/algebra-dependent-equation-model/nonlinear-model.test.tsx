import {renderToStaticMarkup} from 'react-dom/server';
import {afterAll, beforeAll, expect, it, vi} from 'vitest';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isQuadraticRationalContext, quadraticRationalContext} from '../../../../types/problem-guards/quadratic-rational-context.ts';
import type {NonlinearQuantityContext, QuadraticRationalContextProblem} from '../../../../types/quadratic-rational-context-problems.ts';

let Core: typeof import('./view.tsx').AlgebraDependentEquationModelCore;
beforeAll(async () => { vi.stubGlobal('window', {}); Core = (await import('./view.tsx')).AlgebraDependentEquationModelCore; });
afterAll(() => vi.unstubAllGlobals());
const fixtures: NonlinearQuantityContext[] = [
    {kind: 'garden-plots', plots: 2, extraLength: 3}, {kind: 'seating-sections', sections: 3, extraSeats: 2},
    {kind: 'shared-fee', base: 8, shared: 120}, {kind: 'station-budget', base: 5, shared: 48, fewerTasks: 2}
];
function render(data: QuadraticRationalContextProblem, isSolutionView: boolean, prop = false) {
    const payload: ViewRenderPayload<'algebra-dependent-equation-model'> = {viewId: 'algebra-dependent-equation-model',
        isSolutionView, seed: 1, problem: {type: 'arithmetic', data, labels: []}, targetLabels: []};
    return renderToStaticMarkup(<Core payload={payload} config={{presentation: prop ? 'proportional-model' : 'quantitative-model'}}/>);
}

it.each(fixtures)('uses the entire domain of the $kind situation without revealing the rule in the question', context => {
    const data = quadraticRationalContext(context, 3, 9, 6, 'model');
    const question = render(data, false), solution = render(data, true);
    expect(question).not.toContain('data-role="nonlinear-rule"');
    expect(question).not.toContain('the independent quantity');
    expect(question).toContain(context.kind === 'garden-plots' ? 'any real value' : 'any whole number');
    for (const text of ['data-role="nonlinear-rule"', 'the independent quantity', 'the dependent quantity', data.output.unit]) expect(solution).toContain(text);
    if (context.kind === 'station-budget') {
        expect(solution).toContain('n ≠ 0, n ≠ 2');
        expect(solution).toContain('factor cancels');
    }
    expect(() => render(data, false, true)).toThrow('direct proportion');
});

it('rejects broken full-domain, graph and procedure evidence', () => {
    const data = quadraticRationalContext(fixtures[3]!, 3, 9, 6, 'model');
    const invalid = [{}, {...data, rule: {...data.rule, excludedInputs: [0]}}, {...data, domain: {...data.domain, minimum: 2}},
        {...data, graph: {...data.graph, points: data.graph.points.slice(1)}}, {...data, example: {...data.example, steps: []}},
        {...data, context: {...data.context, kind: 'unknown'}}, {...data, relationEvidence: {kind: 'contextual-law', fromRule: {numerator: 5, denominator: 1}}}];
    for (const bad of invalid) {
        expect(isQuadraticRationalContext(bad)).toBe(false);
    }
    expect(() => render(invalid[1] as QuadraticRationalContextProblem, true)).toThrow('witnesses');
});
