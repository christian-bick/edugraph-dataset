import {describe, expect, it} from 'vitest';
import type {PlaneGridResizePolygon, PlaneGridResizingProblem} from '../geometry-problems.ts';
import {isPlaneGridResizingProblem, resizePlaneGridOutline} from './plane-grid-resizing.ts';

const source: PlaneGridResizePolygon = [[2, 2], [6, 2], [6, 4], [4, 4], [4, 7], [2, 7]];
const image: PlaneGridResizePolygon = [[2, 2], [10, 2], [10, 6], [6, 6], [6, 12], [2, 12]];
const enlargement: PlaneGridResizingProblem = {kind: 'plane-grid-resizing', gridSize: 16, source, anchor: source[0], factor: 2, image};

describe('anchored integral grid resizing', () => {
    it('produces the exact image and its reverse at the same fixed corner', () => {
        expect(resizePlaneGridOutline(source, source[0], 2)).toEqual(image);
        expect(resizePlaneGridOutline(image, image[0], 0.5)).toEqual(source);
        expect(isPlaneGridResizingProblem(enlargement)).toBe(true);
        expect(isPlaneGridResizingProblem({...enlargement, source: image, image: source, factor: 0.5})).toBe(true);
    });

    it.each([
        null,
        {...enlargement, kind: 'another-task'},
        {...enlargement, gridSize: 10},
        {...enlargement, factor: 3},
        {...enlargement, anchor: [3, 2]},
        {...enlargement, source: source.slice(0, 5)},
        {...enlargement, image: [[2, 2], [11, 2], ...image.slice(2)]},
        {...enlargement, image: [[2, 2], [10, 2.5], ...image.slice(2)]},
        {...enlargement, source: [[0, 2], ...source.slice(1)]}
    ])('rejects invalid resizing records', invalid => {
        expect(isPlaneGridResizingProblem(invalid)).toBe(false);
    });

    it.each([
        ['crossed', [[2, 3], [6, 3], [6, 7], [4, 7], [4, 2], [2, 2]]],
        ['degenerate', [[2, 2], [2, 2], [6, 4], [4, 4], [4, 7], [2, 7]]],
        ['diagonal', [[2, 2], [6, 3], [6, 4], [4, 4], [4, 7], [2, 7]]]
    ] as const)('rejects a %s outline even when resized exactly', (_, outline) => {
        const anchor = outline[0];
        expect(isPlaneGridResizingProblem({...enlargement, source: outline, anchor, image: resizePlaneGridOutline(outline, anchor, 2)}))
            .toBe(false);
    });
});
