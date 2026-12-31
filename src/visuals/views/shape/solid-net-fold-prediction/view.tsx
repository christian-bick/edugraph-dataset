import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isPolyhedralNetProblem} from '../../../../types/problem-guards/polyhedral-net.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {NetFoldPredictionDiagram} from '../polyhedral-net-diagram.tsx';
import {foldFaceMark, selectMarkedNetSeam} from '../polyhedral-net-folding.ts';
import {type SolidNetFoldPredictionViewConfig, SolidNetFoldPredictionViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'solid-net-fold-prediction';

interface CoreProps {
    config: SolidNetFoldPredictionViewConfig;
    payload: ViewRenderPayload<typeof VIEW_ID>;
}

export function SolidNetFoldPredictionCore({config, payload}: CoreProps) {
    const data = payload.problem.data;
    if (!isPolyhedralNetProblem(data)) {
        throw new ViewValidationError(VIEW_ID, 'The net and solid must have exact matching faces and fold edges.');
    }
    if (typeof config.markedSeam !== 'number' || !Number.isInteger(config.markedSeam) || config.markedSeam < 0 || config.markedSeam > 6) {
        throw new ViewValidationError(VIEW_ID, 'The view needs a selected cut edge.');
    }
    const seam = selectMarkedNetSeam(data, config.markedSeam);
    const original = foldFaceMark(data, seam.marked.faceId);
    const mate = foldFaceMark(data, seam.mate.faceId);
    return (
        <main className="w-[676px] max-w-full rounded-2xl bg-white p-7 font-sans text-slate-800">
            <h1 className="text-xl font-bold leading-relaxed">
                When the net is folded, which face will share the highlighted edge with face {original}?
            </h1>
            <p className="mt-1 text-slate-600">Fold along the dashed lines.</p>
            <NetFoldPredictionDiagram data={data} seam={seam} solved={payload.isSolutionView} />
            {payload.isSolutionView && (
                <p className="rounded-xl bg-emerald-50 p-4 leading-relaxed text-emerald-900" data-role="fold-prediction-answer">
                    <strong>Face {mate} meets face {original}.</strong>
                    {' '}The two blue edge copies become one shared edge when the net closes.
                </p>
            )}
        </main>
    );
}

export const SolidNetFoldPrediction = withConfig(SolidNetFoldPredictionViewSchema, SolidNetFoldPredictionCore);

let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        if (!root) root = createRoot(container);
        root.render(<SolidNetFoldPrediction payload={payload} />);
    };
}
