import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isScaleDrawingReproductionProblem} from '../../../../types/problem-guards/scale-drawing-figure.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {ScaleDrawingGrid, ScaleDrawingKey, scaleValue} from '../scale-drawing-presentation.tsx';
import {ScalePlanConstructionViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'scale-plan-construction';

export function ScalePlanConstructionCore({payload}: {payload: ViewRenderPayload<typeof VIEW_ID>}) {
    const {problem: {data}, isSolutionView} = payload;
    if (!isScaleDrawingReproductionProblem(data)) throw new ViewValidationError(VIEW_ID, 'Expected one rectangle with exact actual dimensions and a scale drawing.');
    const {context, actual, newScale, newDrawing} = data;
    const scale = scaleValue(newScale.actualPerDrawingUnit);
    return (
        <main className="w-[700px] max-w-full rounded-xl bg-white p-6 font-sans text-slate-900">
            <p className="text-xl">A rectangular {context} is {scaleValue(actual.width)} m wide and {scaleValue(actual.height)} m long.
                On the plan, {scaleValue(newScale.drawingLength)} cm represents {scaleValue(newScale.actualLength)} m.</p>
            <p className="mt-3 text-lg font-semibold">Draw the footprint on the grid, where each square is 1 cm on a side. Add a scale key and check the lengths.</p>
            <div className="mx-auto mt-3 max-w-[500px]" data-role="drawing-workspace">
                <ScaleDrawingGrid shape={isSolutionView ? newDrawing : undefined} />
            </div>
            {isSolutionView && <section className="mt-3 space-y-3 rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-emerald-950" aria-label="Scale and length checks">
                <ScaleDrawingKey heading="Scale key" scale={newScale} />
                <p data-role="scale-plan-width">Width on plan: {scaleValue(actual.width)} m ÷ {scale} m/cm = {scaleValue(newDrawing.width)} cm.</p>
                <p data-role="scale-plan-length">Length on plan: {scaleValue(actual.height)} m ÷ {scale} m/cm = {scaleValue(newDrawing.height)} cm.</p>
                <p>Multiplying each plan length by {scale} m/cm gives its original measure in metres.</p>
            </section>}
        </main>
    );
}

const ScalePlanConstruction = withConfig(ScalePlanConstructionViewSchema, ScalePlanConstructionCore);

let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        root ??= createRoot(container);
        root.render(<ScalePlanConstruction payload={payload} />);
    };
}
