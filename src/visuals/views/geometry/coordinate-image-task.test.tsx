import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import type {PlaneCoordinatePair, PlaneMotion} from '../../../types/geometry-problems.ts';
import {applyCoordinateImage, CoordinateImageGrid, enteredPoints, imageCommand} from './coordinate-image-task.tsx';

const source: readonly PlaneCoordinatePair[] = [[1, 0], [3, 0], [2, 4]];

it.each([
    [{kind: 'dilation', scale: 0.5}, [[0.5, 0], [1.5, 0], [1, 2]], 'Dilate(0.5, O)'],
    [{kind: 'translation', offset: [-1, 2]}, [[0, 2], [2, 2], [1, 6]], 'Translate((-1, 2))'],
    [{kind: 'reflection', axis: 'y=-x'}, [[0, -1], [0, -3], [-4, -2]], 'Reflect(y=-x)'],
    [{kind: 'rotation', quarterTurns: 1}, [[0, 1], [0, 3], [-4, 2]], 'Rotate(90°, O)']
] as const)('uses the entered points to drive the correct image for %j', (motion, image, command) => {
    expect(applyCoordinateImage(source, motion).map(point => point.map(coordinate => coordinate + 0))).toEqual(image);
    expect(imageCommand(motion)).toBe(command);
});

it('requires distinct valid coordinate pairs', () => {
    expect(enteredPoints(['(1, 0)', '3, 0', '2,4'])).toEqual(source);
    expect(enteredPoints(['(1, 0', '3, 0', '2,4'])).toBeUndefined();
    expect(enteredPoints(['(1, 0)', '1,0', '2,4'])).toBeUndefined();
});

it('draws the given figure and rays, and only plots labelled image vertices when supplied', () => {
    const motion: PlaneMotion = {kind: 'dilation', scale: 2};
    const question = renderToStaticMarkup(<CoordinateImageGrid source={source} motion={motion} bound={12} rays />);
    const answer = renderToStaticMarkup(<CoordinateImageGrid source={source} motion={motion} bound={12} rays
        image={applyCoordinateImage(source, motion)} />);
    expect(question).not.toContain('transformed-figure');
    expect(question.match(/data-role="dilation-ray"/g)).toHaveLength(3);
    expect(answer).toContain('transformed-figure');
    expect(answer).toContain('A′');
    expect(answer).toContain('B′');
    expect(answer).toContain('C′');
});
