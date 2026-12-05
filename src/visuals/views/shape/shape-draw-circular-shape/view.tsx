import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isConstrainedFigureDrawingProblem} from '../../../../types/problem-guards/constrained-figure-drawing.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {MeasuredShapeDrawingView} from '../measured-shape-drawing-view.tsx';
import {ShapeDrawingView} from '../shape-drawing-view.tsx';
import {withConfig} from '../../withConfig.tsx';
import {
    ShapeDrawCircularShapeViewConfig,
    ShapeDrawCircularShapeViewSchema
} from './spec.ts';
import '../../../../tailwind.css';

interface CoreProps {
    config: ShapeDrawCircularShapeViewConfig;
    payload: ViewRenderPayload<'shape-draw-circular-shape'>;
}

export const ShapeDrawCircularShapeCore = ({config, payload}: CoreProps) => {
    const data = payload.problem.data;
    if (data?.kind === 'constrained-figure') {
        if (!isConstrainedFigureDrawingProblem(data) || !config.presentation || config.presentation === 'attributes') {
            throw new ViewValidationError('shape-draw-circular-shape', 'The measured construction or its presentation is invalid.');
        }
        return <MeasuredShapeDrawingView data={data} presentation={config.presentation} solution={payload.isSolutionView} />;
    }
    return <ShapeDrawingView mode="attributes"
        expectedFamily="circular"
        payload={{...payload, problem: {...payload.problem, data}}}
        viewId="shape-draw-circular-shape"
    />;
};

export const ShapeDrawCircularShape = withConfig(
    ShapeDrawCircularShapeViewSchema,
    ShapeDrawCircularShapeCore
);

let root: ReturnType<typeof createRoot> | null = null;

window.renderView = (payload: ViewRenderPayload<'shape-draw-circular-shape'>) => {
    const container = document.getElementById('view');
    if (container) {
        if (!root) root = createRoot(container);
        root.render(<ShapeDrawCircularShape payload={payload}/>);
    }
};
