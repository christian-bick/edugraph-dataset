import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import type {GeometricDesignRelationProblem} from '../../../../types/geometric-design-relations.ts';
import {GeometryContextDecisionCore} from './view.tsx';

const basis = {kind: 'geometric-design-relations'} as const;
function render(data: GeometricDesignRelationProblem, isSolutionView: boolean): string {
    return renderToStaticMarkup(<GeometryContextDecisionCore payload={{viewId: 'geometry-context-decision',
        problem: {type: 'shape', data, labels: []}, targetLabels: [], seed: 1, isSolutionView}} />);
}

it.each([
    [{...basis, task: 'mirror', left: [[-4, -2], [-2, 2]], right: [[4, -2], [2, 2]]}, 'changes (x, y) into (−x, y)'],
    [{...basis, task: 'fit', opening: [6, 4], part: [4, 6]}, 'Turning a rectangle preserves both side lengths'],
    [{...basis, task: 'scale', room: [6, 4], plan: [18, 12], centimetersPerMeter: 3}, '18 cm and 12 cm'],
    [{...basis, task: 'parallel', reference: [[-4, -1], [4, 1]], proposed: [[-4, 2], [4, 4]]}, '16 = 16'],
    [{...basis, task: 'perpendicular', reference: [[-4, -1], [4, 1]], proposed: [[1, -4], [-1, 4]]}, 'Turning that direction 90°']
] satisfies Array<[GeometricDesignRelationProblem, string]>)('explains the exact invariant for %j only in the solution', (data, proof) => {
    const question = render(data, false);
    expect(question).toContain('role="img"');
    expect(question).not.toContain('data-role="design-decision"');
    const answer = render(data, true);
    expect(answer).toContain('The design meets the requirement.');
    expect(answer).toContain(proof);
});

it('justifies an unsuitable plan and rejects coincident rails', () => {
    const half = {...basis, task: 'scale', room: [6, 4], plan: [18, 13], centimetersPerMeter: 3} as const;
    expect(render(half, true)).toContain('The design does not meet the requirement.');
    expect(() => render({...basis, task: 'parallel', reference: [[0, 0], [1, 0]], proposed: [[-1, 0], [2, 0]]}, true))
        .toThrow('exact geometric measurements');
});
