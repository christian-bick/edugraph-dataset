import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isBivariateMeasurementsProblem} from '../../../../types/problem-guards/grade-08-functions-statistics.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {CoordinatePlot, ExerciseCard, WorkedAnswer} from '../../grade-08-quantitative-display.tsx';
import {measurementLabel} from '../bivariate-measurement-display.tsx';
import {ScatterPlotLineFitViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'scatter-plot-line-fit';

export function ScatterPlotLineFitCore({payload}: {
    payload: ViewRenderPayload<typeof VIEW_ID>;
}) {
    const {data} = payload.problem;
    if (!isBivariateMeasurementsProblem(data)) throw new ViewValidationError(VIEW_ID, 'The problem data does not satisfy its mathematical contract.');
    if (data.profile !== 'linear-model') throw new ViewValidationError(VIEW_ID, 'Expected measurements with a straight-line trend.');
    const xLabel = measurementLabel(data.input), yLabel = measurementLabel(data.output);
    const start = data.model.points[0]!, end = data.model.points.at(-1)!;
    return <ExerciseCard title="Fit a line by eye">
        <p>Choose two well-separated positions for a line that follows the center of the cloud. Draw the line across the observed range and explain your placement.</p>
        <CoordinatePlot scalePoints={data.observations} points={data.observations} line={payload.isSolutionView ? [start, end] : []} xLabel={xLabel} yLabel={yLabel} />
        {payload.isSolutionView && <WorkedAnswer>
            A possible line passes through ({start.x}, {start.y}) and ({end.x}, {end.y}). It follows the overall trend with points on both sides.
            Other lines through the same general trend can also be reasonable.
        </WorkedAnswer>}
    </ExerciseCard>;
}

export const ScatterPlotLineFit = withConfig(ScatterPlotLineFitViewSchema, ScatterPlotLineFitCore);
let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        if (!root) root = createRoot(container);
        root.render(<ScatterPlotLineFit payload={payload} />);
    };
}
