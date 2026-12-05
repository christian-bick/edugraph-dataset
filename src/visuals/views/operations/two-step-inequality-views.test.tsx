import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import {buildTwoStepInequalityProblem} from '../../../generators/algebra/algebra-inequalities/two-step.ts';
import type {ViewRenderPayload} from '../../../types/ml-engine.ts';
import type {AlgebraicInequalityProblem} from '../../../types/problems.ts';
import {AlgebraInequalityContextInterpretationCore} from './algebra-inequality-context-interpretation/view.tsx';
import {AlgebraInequalityModelSolveCore} from './algebra-inequality-model-solve/view.tsx';

const elevation = buildTwoStepInequalityProblem('less', {
    story: 'relative-elevation', coefficient: {numerator: -3, denominator: 2}, offset: {numerator: 2, denominator: 1}, boundaryTick: 3
});
const vouchers = buildTwoStepInequalityProblem('greater', {
    story: 'voucher-balance', coefficient: {numerator: 2, denominator: 1}, offset: {numerator: 19, denominator: 1}, boundaryTick: 5
});
const integralBoundary = buildTwoStepInequalityProblem('greater', {
    story: 'voucher-balance', coefficient: {numerator: 2, denominator: 1}, offset: {numerator: 19, denominator: 1}, boundaryTick: 4
});

function payload<View extends 'algebra-inequality-model-solve' | 'algebra-inequality-context-interpretation'>(viewId: View,
    data: AlgebraicInequalityProblem, isSolutionView: boolean): ViewRenderPayload<View> {
    return {viewId, isSolutionView, seed: 1, targetLabels: [], problem: {type: 'arithmetic', data, labels: []}};
}

it.each([
    [elevation, 'strictly below', 'Subtract 2 from both sides.', 'Dividing by a negative number reverses the inequality.'],
    [vouchers, 'strictly above', 'Subtract 19 from both sides.', 'Dividing by a positive number keeps the inequality direction.']
] as const)('models the original story and shows the proper rule for the divisor sign', (data, originalDirection, subtract, divide) => {
    const render = (solved: boolean) => renderToStaticMarkup(<AlgebraInequalityModelSolveCore payload={payload('algebra-inequality-model-solve', data, solved)} />);
    const question = render(false);
    const solution = render(true);
    expect(question).toContain(originalDirection);
    expect(question).toContain('Write a strict inequality for the situation');
    expect(question).not.toContain('data-role="two-step-inequality-work"');
    expect(question).not.toContain('data-role="two-step-inequality-meaning"');
    expect(solution).toContain('data-role="two-step-inequality-work"');
    expect(solution.indexOf(subtract)).toBeGreaterThan(-1);
    expect(solution.indexOf(divide)).toBeGreaterThan(solution.indexOf(subtract));
});

it('interprets the reversed open ray without giving that interpretation in the question', () => {
    const render = (solved: boolean) => renderToStaticMarkup(<AlgebraInequalityContextInterpretationCore payload={payload('algebra-inequality-context-interpretation', elevation, solved)} />);
    const question = render(false);
    expect(question).toContain('data-role="interpret-original-inequality"');
    expect(question).toContain('data-role="interpret-solved-inequality"');
    expect(question).not.toContain('data-role="two-step-inequality-meaning"');
    const solution = render(true);
    expect(solution).toContain('True elevations strictly above 3/2 meters relative to sea level meet the condition.');
    expect(solution).toContain('Exactly 3/2 meters is excluded');
});

it.each([
    [vouchers, 'The boundary 5/2 dollars is excluded by the strict inequality and is not one of the available voucher totals.'],
    [integralBoundary, 'Exactly 2 dollars gives equality at the threshold, so it is excluded.']
] as const)('intersects the solved inequality with whole voucher amounts and explains strictness', (data, reason) => {
    const solution = renderToStaticMarkup(<AlgebraInequalityContextInterpretationCore payload={payload('algebra-inequality-context-interpretation', data, true)} />);
    expect(solution).toContain('Allowed total face values: 3, 4 dollars.');
    expect(solution).toContain(reason);
});
