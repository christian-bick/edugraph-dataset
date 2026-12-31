import {expect, it} from 'vitest';
import type {PlaneGridMotionProblem} from '../geometry-problems.ts';
import {buildPlaneGridMotion} from '../../generators/geometry/plane-grid-motions/domain.ts';
import {isPlaneGridMotionProblem} from './plane-grid-motion.ts';

const model = {
    kind: 'plane-grid-motion', gridSize: 16, motion: 'reflection',
    source: [[2, 6], [6, 6], [6, 7], [3, 7], [3, 9], [2, 9]],
    reflection: {axis: 'vertical', coordinate: 8},
    rotation: {center: [8, 5], quarterTurns: 3},
    translation: {offset: [8, 0]}
} as const satisfies Omit<PlaneGridMotionProblem, 'images'>;

const valid = buildPlaneGridMotion(model)!;

it('builds exact local mirror, turn and slide images', () => {
    expect(isPlaneGridMotionProblem(valid)).toBe(true);
    expect(valid.images).toEqual({
        reflection: [[14, 6], [10, 6], [10, 7], [13, 7], [13, 9], [14, 9]],
        rotation: [[9, 11], [9, 7], [10, 7], [10, 10], [12, 10], [12, 11]],
        translation: [[10, 6], [14, 6], [14, 7], [11, 7], [11, 9], [10, 9]]
    });
});

it.each([
    null, {}, {...valid, kind: 'other'}, {...valid, gridSize: 14}, {...valid, motion: 'dilation'}, {...valid, images: null},
    {...valid, source: []}, {...valid, source: [[2, 6], [6, 6], [6, 7], , [3, 9], [2, 9]]},
    {...valid, reflection: {axis: 'oblique', coordinate: 8}}, {...valid, reflection: {axis: 'vertical', coordinate: 16}},
    {...valid, reflection: {axis: 'vertical', coordinate: 4}},
    {...valid, rotation: {center: [8, 5], quarterTurns: 2}}, {...valid, rotation: {center: [-1, 5], quarterTurns: 1}},
    {...valid, translation: {offset: [17, 0]}}, {...valid, translation: {offset: [0, 0]}},
    {...valid, images: {...valid.images, rotation: valid.images.translation}},
    {...valid, images: {...valid.images, rotation: [[8, 11], ...valid.images.rotation.slice(1)]}}
])('rejects malformed or forged motion evidence %#', value => {
    expect(isPlaneGridMotionProblem(value)).toBe(false);
});

it.each([
    [[2, 6], [6, 6], [6, 7], [3, 7], [3, 10], [2, 10]],
    [[2, 6], [6, 6], [6, 7], [4, 7], [3, 9], [2, 9]],
    [[2, 6], [6, 6], [6, 7], [6, 7], [3, 9], [2, 9]],
    [[2, 6], [6, 6], [3, 7], [6, 7], [3, 9], [2, 9]]
] as const)('rejects symmetric, noncanonical or malformed outlines %#', (...source) => {
    expect(buildPlaneGridMotion({...model, source})).toBeUndefined();
});
