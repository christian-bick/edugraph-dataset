import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import type {FigureVertex} from '../../../types/vector-bounded-figures.ts';
import {VectorBoundedFigure} from './vector-bounded-figure.tsx';

function drawingPoints(vertices: readonly FigureVertex[], dimension: 2 | 3) {
    const markup = renderToStaticMarkup(<VectorBoundedFigure vertices={vertices} dimension={dimension} marked={['AB', 'AD', 'AE']} />);
    const plotted = [...markup.matchAll(/<circle cx="([^"]+)" cy="([^"]+)"/g)]
        .map(([, x, y]) => ({x: Number(x), y: Number(y)}));
    return {markup, plotted};
}

function named(points: readonly FigureVertex['point'][]): FigureVertex[] {
    return points.map((point, index) => ({name: 'ABCDEFGH'[index]!, point}));
}

it.each([
    named([[0, 2, -2], [9, 2, -2], [11, 6, -2], [2, 6, -2], [-1, 1, 0], [8, 1, 0], [10, 5, 0], [1, 5, 0]]),
    named([[-3, -1, 1], [1, -1, 1], [4, 8, 1], [0, 8, 1], [-5, -2, 3], [-1, -2, 3], [2, 7, 3], [-2, 7, 3]])
].map(vertices => [vertices] as const))('separates the crowded vertices without breaking any corresponding edges', vertices => {
    const {markup, plotted} = drawingPoints(vertices, 3);
    expect(plotted).toHaveLength(8);
    expect(markup.match(/<line /g)).toHaveLength(12);
    expect(markup.match(/stroke="#1d4ed8"/g)).toHaveLength(3);
    for (let i = 0; i < plotted.length; i++) for (const other of plotted.slice(i + 1)) {
        expect(Math.hypot(plotted[i]!.x - other.x, plotted[i]!.y - other.y)).toBeGreaterThan(18);
    }
    const a = plotted[0]!, e = plotted[4]!;
    for (let i = 1; i < 4; i++) {
        const base = plotted[i]!, shifted = plotted[i + 4]!;
        expect(shifted.x - base.x).toBeCloseTo(e.x - a.x, 10);
        expect(shifted.y - base.y).toBeCloseTo(e.y - a.y, 10);
    }
});

it('keeps the normal planar projection and all four vertex names', () => {
    const {markup, plotted} = drawingPoints(named([[0, 0, 0], [4, 0, 0], [4, 4, 0], [0, 4, 0]]), 2);
    expect(plotted).toEqual([{x: 164, y: 188}, {x: 316, y: 188}, {x: 316, y: 36}, {x: 164, y: 36}]);
    expect([...markup.matchAll(/>([ABCD])<\/text>/g)].map(([, letter]) => letter)).toEqual(['A', 'B', 'C', 'D']);
});
