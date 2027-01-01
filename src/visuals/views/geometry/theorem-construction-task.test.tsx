import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import type {TheoremConstructionProblem} from '../../../types/theorem-construction.ts';
import {TheoremConstructionTask} from './theorem-construction-task.tsx';

const problems: readonly TheoremConstructionProblem[] = [
    {kind: 'theorem-construction', theorem: 'pythagoras', legs: [3, 4], targetSquared: 25},
    {kind: 'theorem-construction', theorem: 'similarity', original: [[0, 0], [4, 0], [2, 3]], factor: 2}
];

it.each(problems)('shows tool-specific solution evidence for $theorem', data => {
    const render = (digital: boolean, answer: boolean) => renderToStaticMarkup(
        <TheoremConstructionTask data={data} viewId="theorem-construction-test" theorem={data.theorem} digital={digital} answer={answer} />);
    const question = render(true, false);
    expect(question).toContain('Digital geometry workspace');
    expect(question).not.toContain('data-role="construction-command-record"');
    expect(question).not.toMatch(/<(button|input|select)\b/);

    const digitalSolution = render(true, true);
    expect(digitalSolution).toContain('Digital geometry workspace');
    expect(digitalSolution).toContain('data-role="construction-command-record"');
    expect(digitalSolution).toContain(data.theorem === 'pythagoras' ? 'Perpendicular(A, Line(A, B))' : 'B′ = Dilate(B, A, 2)');

    const paperSolution = render(false, true);
    expect(paperSolution).toContain('data-role="compass-marks"');
    expect(paperSolution).toContain('with the straightedge');
    expect(paperSolution).not.toContain('data-role="construction-command-record"');
});
