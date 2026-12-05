import {renderToStaticMarkup} from 'react-dom/server';
import {describe, expect, it} from 'vitest';
import type {ViewRenderPayload} from '../../../types/ml-engine.ts';
import type {ScaleDrawingFigureProblem} from '../../../types/problems.ts';
import {ScaleDrawingCalculationCore} from './scale-drawing-calculation/view.tsx';
import {ScaleDrawingReproductionCore} from './scale-drawing-reproduction/view.tsx';
import {scaleAreaProblem, scaleEnlargement, scaleLengthProblem, scaleReduction} from './scale-drawing-view-fixtures.ts';

type ViewId = 'scale-drawing-calculation' | 'scale-drawing-reproduction';

function payload<T extends ViewId>(viewId: T, isSolutionView: boolean, data: ScaleDrawingFigureProblem): ViewRenderPayload<T> {
    return {viewId, isSolutionView, problem: {type: 'shape', data, labels: []}, targetLabels: [], seed: 1};
}

describe('calculate an actual measure from a scale drawing', () => {
    it('shows the corresponding marked sides and converts a nonunit scale key in the right direction', () => {
        const view = (isSolutionView: boolean) => renderToStaticMarkup(
            <ScaleDrawingCalculationCore payload={payload('scale-drawing-calculation', isSolutionView, scaleLengthProblem)} />
        );
        const question = view(false);
        const solution = view(true);
        expect(question).toContain('2 cm represents 12 m.');
        expect(question.match(/data-role="scale-width-label"/g)).toHaveLength(2);
        expect(question).toContain('? m');
        expect(question).not.toContain('24 m');
        expect(solution).toContain('12 m ÷ 2 cm = 6 m/cm');
        expect(solution).toContain('4 cm × 6 m/cm = 24 m');
    });

    it('squares the linear conversion factor and reports an exact area with square units', () => {
        const view = (isSolutionView: boolean) => renderToStaticMarkup(
            <ScaleDrawingCalculationCore payload={payload('scale-drawing-calculation', isSolutionView, scaleAreaProblem)} />
        );
        const question = view(false);
        const solution = view(true);
        expect(question).toContain('? m²');
        expect(question).not.toContain('432 m²');
        expect(solution).toContain('4 cm × 3 cm = 12 cm²');
        expect(solution).toContain('(6 m/cm)²');
        expect(solution).toContain('36 m²/cm²');
        expect(solution).toContain('12 cm² × 36 m²/cm² = 432 m²');
    });
});

describe('reproduce a scale drawing', () => {
    it('supplies a blank target grid in Q and plots the enlargement with the same grid pitch in S', () => {
        const view = (isSolutionView: boolean) => renderToStaticMarkup(
            <ScaleDrawingReproductionCore payload={payload('scale-drawing-reproduction', isSolutionView, scaleEnlargement)} />
        );
        const question = view(false);
        const solution = view(true);
        expect(question).toContain('Draw the same rectangular garden on the second grid');
        expect(question).toContain('1 cm represents 3 m.');
        expect(question).toContain('Blank centimeter drawing grid');
        expect(question.match(/data-role="scale-reproduction-grid"/g)).toHaveLength(2);
        expect(question.match(/data-role="scale-reproduction-outline"/g)).toHaveLength(1);
        expect(question).not.toContain('Width 8 cm');
        const outlines = solution.match(/<rect[^>]*data-role="scale-reproduction-outline"/g);
        expect(outlines).toHaveLength(2);
        expect(outlines?.[0]).toContain('width="70" height="52.5"');
        expect(outlines?.[1]).toContain('width="140" height="105"');
        expect(solution).toContain('6 ÷ 3 = 2');
        expect(solution).toContain('4 cm × 2 = 8 cm');
        expect(solution).toContain('3 cm × 2 = 6 cm');
    });

    it('allows a reduction and preserves its fractional dimension exactly', () => {
        const solution = renderToStaticMarkup(
            <ScaleDrawingReproductionCore payload={payload('scale-drawing-reproduction', true, scaleReduction)} />
        );
        expect(solution).toContain('6 ÷ 12 = 1/2');
        expect(solution).toContain('3 cm × 1/2 = 3/2 cm');
        expect(solution.match(/<rect[^>]*data-role="scale-reproduction-outline"/g)?.[1]).toContain('width="35" height="26.25"');
    });
});
