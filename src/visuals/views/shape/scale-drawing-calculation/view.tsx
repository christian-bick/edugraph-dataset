import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isScaleDrawingFigureProblem} from '../../../../types/problem-guards/scale-drawing-figure.ts';
import {validateProblemData, ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {LinearScaleNormalization, MeasuredScaleRectangle, ScaleDrawingKey, scaleValue} from '../scale-drawing-presentation.tsx';
import {ScaleDrawingCalculationViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'scale-drawing-calculation';

export function ScaleDrawingCalculationCore({payload}: {payload: ViewRenderPayload<typeof VIEW_ID>}) {
    const {data} = payload.problem;
    validateProblemData(VIEW_ID, data, ['kind', 'context', 'profile', 'drawing', 'actual', 'scale']);
    if (!isScaleDrawingFigureProblem(data) || data.profile === 'reproduce') {
        throw new ViewValidationError(VIEW_ID, 'Expected a scale drawing with an exact actual length or area.');
    }

    const {context, drawing, actual, scale} = data;
    const drawingLabels = {width: `${scaleValue(drawing.width)} cm`, height: `${scaleValue(drawing.height)} cm`};
    const markedSide = data.profile === 'length' ? data.measuredSide : undefined;
    const actualLabels = markedSide
        ? {[markedSide]: payload.isSolutionView ? `${scaleValue(actual[markedSide])} m` : '? m'}
        : payload.isSolutionView ? {width: `${scaleValue(actual.width)} m`, height: `${scaleValue(actual.height)} m`} : {};
    const areaLabel = data.profile === 'area' && !payload.isSolutionView ? '? m²' : undefined;
    return <main className="w-[760px] max-w-[96vw] rounded-xl border border-slate-200 bg-slate-50 p-6 text-lg text-slate-900">
        <h1 className="text-2xl font-semibold">Find the actual {markedSide ?? 'area'}</h1>
        <p className="mt-4">The drawing represents a rectangular {context}. Use the scale to find its actual {markedSide ?? 'area'}.</p>
        <div className="mt-3"><ScaleDrawingKey heading="Drawing scale" scale={scale} /></div>
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <section className="rounded-lg border border-slate-300 bg-white p-2 text-center">
                <h2 className="pt-1 font-semibold">On the drawing</h2>
                <MeasuredScaleRectangle shape={drawing} labels={drawingLabels} markedSide={markedSide} compact />
            </section>
            <section className="rounded-lg border border-slate-300 bg-white p-2 text-center">
                <h2 className="pt-1 font-semibold">Actual {context} sketch</h2>
                <MeasuredScaleRectangle shape={drawing} labels={actualLabels} markedSide={markedSide} areaLabel={areaLabel} />
            </section>
        </div>
        {payload.isSolutionView && <section className="mt-4 space-y-3 rounded-lg border border-emerald-500 bg-white p-4">
            <LinearScaleNormalization scale={scale} />
            {data.profile === 'length'
                ? <p className="font-semibold" data-role="scale-actual-length">
                    {scaleValue(drawing[data.measuredSide])} cm × {scaleValue(scale.actualPerDrawingUnit)} m/cm = {scaleValue(actual[data.measuredSide])} m
                </p>
                : <>
                    <p data-role="scale-drawing-area">
                        Drawing area = {scaleValue(drawing.width)} cm × {scaleValue(drawing.height)} cm = {scaleValue(data.drawingArea)} cm²
                    </p>
                    <p data-role="scale-area-multiplier">Both dimensions are scaled, so the area factor is ({scaleValue(scale.actualPerDrawingUnit)} m/cm)²
                        {' = '}{scaleValue(data.areaMultiplier)} m²/cm².</p>
                    <p className="font-semibold" data-role="scale-actual-area">
                        Actual area = {scaleValue(data.drawingArea)} cm² × {scaleValue(data.areaMultiplier)} m²/cm² = {scaleValue(data.actualArea)} m²
                    </p>
                </>}
        </section>}
    </main>;
}

export const ScaleDrawingCalculation = withConfig(ScaleDrawingCalculationViewSchema, ScaleDrawingCalculationCore);

let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (container) {
            if (!root) root = createRoot(container);
            root.render(<ScaleDrawingCalculation payload={payload} />);
        }
    };
}
