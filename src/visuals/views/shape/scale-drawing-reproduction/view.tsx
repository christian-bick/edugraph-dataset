import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isScaleDrawingFigureProblem} from '../../../../types/problem-guards/scale-drawing-figure.ts';
import {validateProblemData, ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {ScaleDrawingGrid, ScaleDrawingKey, scaleValue} from '../scale-drawing-presentation.tsx';
import {ScaleDrawingReproductionViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'scale-drawing-reproduction';

export function ScaleDrawingReproductionCore({payload}: {payload: ViewRenderPayload<typeof VIEW_ID>}) {
    const {data} = payload.problem;
    validateProblemData(VIEW_ID, data, ['kind', 'context', 'profile', 'drawing', 'scale', 'newScale', 'newDrawing', 'drawingMultiplier']);
    if (!isScaleDrawingFigureProblem(data) || data.profile !== 'reproduce') {
        throw new ViewValidationError(VIEW_ID, 'Expected two exact drawing scales and corresponding similar drawings.');
    }

    const {context, drawing, scale, newScale, newDrawing, drawingMultiplier} = data;
    const multiplier = scaleValue(drawingMultiplier);
    return <main className="w-[760px] max-w-[96vw] rounded-xl border border-slate-200 bg-slate-50 p-6 text-lg text-slate-900">
        <h1 className="text-2xl font-semibold">Reproduce the scale drawing</h1>
        <p className="mt-4">Draw the same rectangular {context} on the second grid at the new scale. Each grid square is 1 cm on a side in the drawing.</p>
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <section className="rounded-lg border border-slate-300 bg-white p-3 text-center">
                <ScaleDrawingKey heading="Original scale" scale={scale} />
                <ScaleDrawingGrid shape={drawing} />
                <p className="text-base">Width {scaleValue(drawing.width)} cm · Height {scaleValue(drawing.height)} cm</p>
            </section>
            <section className="rounded-lg border border-slate-300 bg-white p-3 text-center">
                <ScaleDrawingKey heading="New scale" scale={newScale} />
                <ScaleDrawingGrid shape={payload.isSolutionView ? newDrawing : undefined} />
                {payload.isSolutionView && <p className="text-base" data-role="scale-new-dimensions">
                    Width {scaleValue(newDrawing.width)} cm · Height {scaleValue(newDrawing.height)} cm
                </p>}
            </section>
        </div>
        {payload.isSolutionView && <section className="mt-4 space-y-3 rounded-lg border border-emerald-500 bg-white p-4">
            <p>One centimeter represents {scaleValue(scale.actualPerDrawingUnit)} m at the original scale
                and {scaleValue(newScale.actualPerDrawingUnit)} m at the new scale.</p>
            <p data-role="scale-reproduction-multiplier">Drawing multiplier = {scaleValue(scale.actualPerDrawingUnit)} ÷ {scaleValue(newScale.actualPerDrawingUnit)} = {multiplier}</p>
            <p data-role="scale-reproduction-width">New width = {scaleValue(drawing.width)} cm × {multiplier} = {scaleValue(newDrawing.width)} cm</p>
            <p data-role="scale-reproduction-height">New height = {scaleValue(drawing.height)} cm × {multiplier} = {scaleValue(newDrawing.height)} cm</p>
        </section>}
    </main>;
}

export const ScaleDrawingReproduction = withConfig(ScaleDrawingReproductionViewSchema, ScaleDrawingReproductionCore);

let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (container) {
            if (!root) root = createRoot(container);
            root.render(<ScaleDrawingReproduction payload={payload} />);
        }
    };
}
