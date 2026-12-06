import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import {buildTwoStepInequalityProblem, inequalityFrames} from '../../../generators/algebra/algebra-inequalities/two-step.ts';
import {isTwoStepInequalityProblem} from '../../../types/problem-guards/algebra-two-step-inequality.ts';
import {TwoStepInequalityGraphBody} from './two-step-inequality-graph.tsx';

it('graphs the solved direction of an elevation inequality with an open endpoint', () => {
    const data = inequalityFrames.map(frame => buildTwoStepInequalityProblem('less', frame))
        .find(problem => problem.twoStep?.reversesOperator && problem.ambientSolution.kind === 'ray');
    if (!isTwoStepInequalityProblem(data)) throw new Error('Expected an exact original inequality and open ray.');
    const question = renderToStaticMarkup(<TwoStepInequalityGraphBody data={data} isSolutionView={false} seed={2} />);
    const solution = renderToStaticMarkup(<TwoStepInequalityGraphBody data={data} isSolutionView seed={2} />);
    expect(question).toContain('data-role="two-step-graph-given"');
    expect(question).not.toContain('data-role="statement-solution-marks"');
    expect(solution).toContain('negative number reverses the inequality');
    expect(solution).toContain('data-role="solution-ray-arrow"');
    expect(solution).toMatch(/data-role="solution-endpoint"[^>]+data-included="false"/);
});

it('graphs each admissible whole voucher total including a singleton', () => {
    const data = inequalityFrames.map(frame => buildTwoStepInequalityProblem('greater', frame))
        .find(problem => problem.ambientDomain.kind === 'finite' && problem.ambientSolution.kind === 'singleton');
    if (!isTwoStepInequalityProblem(data)) throw new Error('Expected a two-step inequality with a unique admissible voucher total.');
    const solution = renderToStaticMarkup(<TwoStepInequalityGraphBody data={data} isSolutionView seed={3} />);
    expect(solution.match(/data-role="solution-member"/g)).toHaveLength(1);
    expect(solution).not.toContain('data-role="solution-ray-arrow"');
});
