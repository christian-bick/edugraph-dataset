import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import {moveMarkedSolid} from '../../../../types/problem-guards/solid-rigid-motion.ts';
import type {SolidRigidMotion, SolidRigidMotionProblem} from '../../../../types/solid-rigid-motion.ts';
import {SolidMotionPredictionCore} from './view.tsx';

const model = {box: {origin: [3, 2, 0], lengths: [4, 3, 2]}, arrow: {tail: [4, 3, 2], tip: [6, 3, 2]}} as const;
function render(data: SolidRigidMotionProblem, isSolutionView: boolean): string {
    return renderToStaticMarkup(<SolidMotionPredictionCore payload={{viewId: 'solid-motion-prediction',
        problem: {type: 'shape', data, labels: []}, targetLabels: [], seed: 1, isSolutionView}} />);
}

it.each([
    [{kind: 'rotation', axisThrough: [1, -2], quarterTurn: 1}, 'counterclockwise', 'Tail at (−4, 1, 2), facing +y', 'quarter turn'],
    [{kind: 'rotation', axisThrough: [1, -2], quarterTurn: -1}, 'clockwise', 'Tail at (6, −5, 2), facing −y', 'quarter turn'],
    [{kind: 'reflection', axis: 'x', coordinate: 1}, 'mirror plane x = 1', 'Tail at (−2, 3, 2), facing −x', '3 units from it'],
    [{kind: 'translation', displacement: [-4, 5, 3]}, 'Move the solid by (−4, 5, 3)', 'Tail at (0, 8, 5), facing +x', 'difference stays the same']
] satisfies Array<[SolidRigidMotion, string, string, string]>)('renders the given reference and verifies the %j image only in the solution',
    (motion, instruction, endpoint, evidence) => {
        const data = {kind: 'solid-rigid-motion', original: model, motion, image: moveMarkedSolid(model, motion)} as const;
        const question = render(data, false);
        expect(question).toContain(instruction);
        expect(question).toContain('tail at (4, 3, 2), facing +x');
        expect(question).toContain('data-reference="' + motion.kind + '"');
        expect(question).toContain('data-role="source-solid"');
        expect(question).not.toContain('data-role="image-solid"');
        expect(question).not.toContain(endpoint);
        const solution = render(data, true);
        expect(solution).toContain('data-role="image-solid"');
        expect(solution).toContain(endpoint);
        expect(solution).toContain(evidence);
    });

it('rejects a fabricated box or arrow image', () => {
    expect(() => render({kind: 'solid-rigid-motion', original: model, image: model,
        motion: {kind: 'reflection', axis: 'x', coordinate: 0}}, true)).toThrow('exact three-dimensional image');
});
