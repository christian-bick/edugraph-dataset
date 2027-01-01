import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import {PowerRootMethodTracesGenerator} from '../../../generators/arithmetic/power-root-method-traces/generator.ts';
import {setSeed} from '../../../lib/random.ts';
import type {ViewRenderPayload} from '../../../types/ml-engine.ts';
import type {PowerRootMethodTraceProblem} from '../../../types/problems.ts';
import {PowerRootMethodChoiceCore} from './power-root-method-choice/view.tsx';
import {PowerRootMethodReviewCore} from './power-root-method-review/view.tsx';
import {PowerRootMethodStepsCore} from './power-root-method-steps/view.tsx';
import {SpreadsheetRootIterationCore} from './spreadsheet-root-iteration/view.tsx';

type ViewId = 'power-root-method-choice' | 'power-root-method-steps' | 'power-root-method-review' | 'spreadsheet-root-iteration';
function payload<T extends ViewId>(viewId: T, data: PowerRootMethodTraceProblem, isSolutionView: boolean): ViewRenderPayload<T> {
    return {viewId, isSolutionView, seed: 1, targetLabels: [], problem: {type: 'arithmetic', data, labels: []}};
}

it.each(['power', 'root'] as const)('gives both methods in the %s choice prompt and the specific procedure in the answer', operation => {
    setSeed('choice');
    const {data} = new PowerRootMethodTracesGenerator().generate({operation});
    const render = (solved: boolean) => renderToStaticMarkup(
        <PowerRootMethodChoiceCore config={{}} payload={payload('power-root-method-choice', data, solved)} />);
    expect(render(false)).toContain('Choose either repeated multiplication or interval narrowing');
    expect(render(false)).not.toContain('Worked answer');
    expect(render(true)).toContain(operation === 'root' ? 'Narrow a bracket by testing squares' : 'Use repeated multiplication');
});

it.each(['power', 'root'] as const)('withholds the unfinished %s steps only in the question', operation => {
    setSeed('steps');
    const {data} = new PowerRootMethodTracesGenerator().generate({operation});
    const render = (solved: boolean) => renderToStaticMarkup(
        <PowerRootMethodStepsCore config={{}} payload={payload('power-root-method-steps', data, solved)} />);
    expect(render(false)).toContain('—');
    expect(render(false)).not.toContain('Worked answer');
    expect(render(true)).not.toContain('—');
    expect(render(true)).toContain('Worked answer');
    if (operation === 'power') {
        expect(render(false)).toMatch(/Factors used<\/th><td[^>]*>Start<\/td><td[^>]*>1<\/td>/);
    }
});

it.each(['power', 'root'] as const)('gives the complete %s proposal in the question and explains its verdict in the answer', operation => {
    const verdicts = new Set<string>();
    for (let seed = 0; seed < 24; seed++) {
        setSeed(seed);
        const {data} = new PowerRootMethodTracesGenerator().generate({operation});
        const render = (solved: boolean) => renderToStaticMarkup(
            <PowerRootMethodReviewCore config={{}} payload={payload('power-root-method-review', data, solved)} />);
        expect(render(false)).not.toContain('Worked answer');
        expect(render(false)).toContain(operation === 'root' ? 'Square-root bisection steps' : 'Running products');
        const solution = render(true);
        expect(solution).toContain('Worked answer');
        verdicts.add(solution.includes('The rule is valid.') ? 'valid' : 'repair');
    }
    expect(verdicts.size).toBe(2);
});

it('shows blank formula cells in the question and linked formulas with the bracket in the solution', () => {
    setSeed('sheet');
    const {data} = new PowerRootMethodTracesGenerator().generate({operation: 'root'});
    const render = (solved: boolean) => renderToStaticMarkup(
        <SpreadsheetRootIterationCore config={{}} payload={payload('spreadsheet-root-iteration', data, solved)} />);
    expect(render(false)).toContain('B1 · Radicand');
    expect(render(false)).toContain('Formula in A5');
    expect(render(false)).not.toContain('=IF(');
    expect(render(false)).not.toMatch(/<(form|button|input|select)\b/);
    expect(render(true)).toContain('=IF(D4&lt;$B$1,C4,A4)');
    expect(render(true)).toContain('Final bracket');
});
