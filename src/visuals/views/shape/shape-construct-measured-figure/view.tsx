import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isConstrainedFigureDrawingProblem} from '../../../../types/problem-guards/constrained-figure-drawing.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {MeasuredShapeDrawingView} from '../measured-shape-drawing-view.tsx';
import {type ShapeConstructMeasuredFigureViewConfig, ShapeConstructMeasuredFigureViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const viewId = 'shape-construct-measured-figure';

export function ShapeConstructMeasuredFigureCore({config, payload}: {
    config: ShapeConstructMeasuredFigureViewConfig; payload: ViewRenderPayload<typeof viewId>
}) {
    const data = payload.problem.data;
    if (!isConstrainedFigureDrawingProblem(data) || !config.presentation) {
        throw new ViewValidationError(viewId, 'The measured construction or its presentation is invalid.');
    }
    return <MeasuredShapeDrawingView data={data} presentation={config.presentation} solution={payload.isSolutionView} />;
}

export const ShapeConstructMeasuredFigure = withConfig(ShapeConstructMeasuredFigureViewSchema, ShapeConstructMeasuredFigureCore);

let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof viewId>) => {
        const container = document.getElementById('view');
        if (!container) return;
        if (!root) root = createRoot(container);
        root.render(<ShapeConstructMeasuredFigure payload={payload} />);
    };
}
