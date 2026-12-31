import {renderToStaticMarkup} from 'react-dom/server';
import {describe, expect, it} from 'vitest';
import type {PlaneGridResizePolygon, PlaneGridResizingProblem} from '../../../../types/geometry-problems.ts';
import {ShapeResizeOnGridCore} from './view.tsx';

const compact: PlaneGridResizePolygon = [[2, 2], [6, 2], [6, 4], [4, 4], [4, 7], [2, 7]];
const large: PlaneGridResizePolygon = [[2, 2], [10, 2], [10, 6], [6, 6], [6, 12], [2, 12]];
const compactPixels = '52,292 132,292 132,252 92,252 92,192 52,192';
const largePixels = '52,292 212,292 212,212 132,212 132,92 52,92';
const enlargement: PlaneGridResizingProblem = {kind: 'plane-grid-resizing', gridSize: 16, source: compact, anchor: compact[0], factor: 2, image: large};
const reduction: PlaneGridResizingProblem = {...enlargement, source: large, factor: 0.5, image: compact};

const render = (data: PlaneGridResizingProblem, isSolutionView: boolean): string => renderToStaticMarkup(
    <ShapeResizeOnGridCore config={{}} payload={{
        problem: {type: 'shape', data, labels: []}, viewId: 'shape-resize-on-grid',
        targetLabels: [], seed: 1, isSolutionView
    }} />
);

function panel(html: string, id: 'original' | 'resized'): string {
    return html.match(new RegExp(`data-grid="${id}"[^>]*>(.*?)</svg>`))?.[1] ?? '';
}

describe('construct a resized outline from a marked corner', () => {
    it.each([
        [enlargement, 'factor of 2', 'Double every side length.', 'twice as many grid squares', compactPixels, largePixels],
        [reduction, 'factor of 1/2', 'Halve every side length.', 'half as many grid squares', largePixels, compactPixels]
    ] as const)('uses the same anchor and only supplies the resized figure in solution for %j',
        (data, factor, instruction, conclusion, original, resized) => {
            const question = render(data, false);
            const solution = render(data, true);
            expect(question).toContain(factor);
            expect(question).toContain(instruction);
            expect(question).toContain('Draw the new outline from the marked corner on the empty grid.');
            expect(question).not.toContain('data-role="resized-outline"');
            expect(question).not.toContain('data-role="corresponding-side"');
            expect(solution).toContain(conclusion);
            expect(solution.match(/data-role="corresponding-side"/g)).toHaveLength(2);
            expect(panel(solution, 'resized')).toContain(`points="${resized}"`);
            expect(panel(solution, 'resized')).toContain('data-role="resized-outline"');

            for (const html of [question, solution]) {
                const given = panel(html, 'original');
                const work = panel(html, 'resized');
                expect(given).toContain(`points="${original}"`);
                expect(given.match(/<path[^>]+>/)?.[0]).toBe(work.match(/<path[^>]+>/)?.[0]);
                expect(given).toMatch(/cx="52" cy="292"[^>]+data-role="fixed-corner"/);
                expect(work).toMatch(/cx="52" cy="292"[^>]+data-role="fixed-corner"/);
                expect(html).not.toContain('<text');
            }
        });

    it('rejects a workspace image that moves the fixed corner', () => {
        const shifted: PlaneGridResizePolygon = [[3, 2], large[1], large[2], large[3], large[4], large[5]];
        expect(() => render({...enlargement, image: shifted}, true))
            .toThrow('exact resized image about the marked corner');
    });
});
