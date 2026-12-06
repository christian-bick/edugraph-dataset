import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isBivariateMeasurementsProblem} from '../../../../types/problem-guards/grade-08-functions-statistics.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {CoordinatePlot, ExerciseCard, WorkedAnswer} from '../../grade-08-quantitative-display.tsx';
import {measurementLabel} from '../bivariate-measurement-display.tsx';
import {ScatterPlotFitAssessmentViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'scatter-plot-fit-assessment';

export function ScatterPlotFitAssessmentCore({payload}: {
    payload: ViewRenderPayload<typeof VIEW_ID>;
}) {
    const {data} = payload.problem;
    if (!isBivariateMeasurementsProblem(data)) throw new ViewValidationError(VIEW_ID, 'The problem data does not satisfy its mathematical contract.');
    if (data.profile !== 'residuals') throw new ViewValidationError(VIEW_ID, 'Expected checked vertical differences.');
    const xLabel = measurementLabel(data.input), yLabel = measurementLabel(data.output);
    return <ExerciseCard title="How well does the line fit?">
        <p>Judge the fit from the vertical gaps between observations and predictions at the same input. Describe their sizes and whether they appear mostly above or below the line.</p>
        <CoordinatePlot scalePoints={[...data.observations, ...data.model.points]} points={data.observations} line={data.model.points}
            gaps={data.residuals} xLabel={xLabel} yLabel={yLabel} />
        {payload.isSolutionView && <WorkedAnswer>
            The largest gap shown is {Math.max(...data.residuals.map(record => Math.abs(record.difference)))} {data.output.unit}.
            Positive and negative gaps occur on both parts of the line, so the line follows the cloud fairly closely across the displayed range.
        </WorkedAnswer>}
    </ExerciseCard>;
}

export const ScatterPlotFitAssessment = withConfig(ScatterPlotFitAssessmentViewSchema, ScatterPlotFitAssessmentCore);
let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        if (!root) root = createRoot(container);
        root.render(<ScatterPlotFitAssessment payload={payload} />);
    };
}
