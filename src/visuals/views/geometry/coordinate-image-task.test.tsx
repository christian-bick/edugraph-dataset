import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import type {PlaneCoordinatePair, PlaneMotion} from '../../../types/geometry-problems.ts';
import {CoordinateImageCommandsCore} from './coordinate-image-commands/view.tsx';
import {CoordinateImageGrid, imageCommand} from './coordinate-image-task.tsx';

const source: readonly PlaneCoordinatePair[] = [[1, 0], [3, 0], [2, 4]];

it.each([
    [{kind: 'dilation', scale: 0.5}, [[0.5, 0], [1.5, 0], [1, 2]], 'Dilate(0.5, O)'],
    [{kind: 'translation', offset: [-1, 2]}, [[0, 2], [2, 2], [1, 6]], 'Translate((-1, 2))'],
    [{kind: 'reflection', axis: 'y=-x'}, [[0, -1], [0, -3], [-4, -2]], 'Reflect(y=-x)'],
    [{kind: 'rotation', quarterTurns: 1}, [[0, 1], [0, 3], [-4, 2]], 'Rotate(90°, O)']
] as const)('prints the command and image vertices only in the worked record for %j', (motion, image, command) => {
    const render = (isSolutionView: boolean) => renderToStaticMarkup(<CoordinateImageCommandsCore payload={{
        viewId: 'coordinate-image-commands', problem: {type: 'shape', labels: [], data: {kind: 'plane-transformation-relations',
            relation: 'coordinates', trials: [{motions: [motion], stages: [source, image], correspondingMeasures: []}]
        }}, seed: 1, targetLabels: [], isSolutionView
    }} />);
    expect(imageCommand(motion)).toBe(command);
    const question = render(false);
    expect(question).not.toContain(command);
    expect(question).not.toContain('transformed-figure');
    expect(question).not.toMatch(/<(button|input|select)\b/);
    const solution = render(true);
    expect(solution).toContain(command);
    expect(solution).toContain('transformed-figure');
    expect(solution).toContain(`A′ (${image[0].join(', ')})`);
});

it('draws the given figure and rays, and only plots labelled image vertices when supplied', () => {
    const motion: PlaneMotion = {kind: 'dilation', scale: 2};
    const question = renderToStaticMarkup(<CoordinateImageGrid source={source} motion={motion} bound={12} rays />);
    const answer = renderToStaticMarkup(<CoordinateImageGrid source={source} motion={motion} bound={12} rays
        image={[[2, 0], [6, 0], [4, 8]]} />);
    expect(question).not.toContain('transformed-figure');
    expect(question.match(/data-role="dilation-ray"/g)).toHaveLength(3);
    expect(answer).toContain('transformed-figure');
    expect(answer).toContain('A′');
    expect(answer).toContain('B′');
    expect(answer).toContain('C′');
});
