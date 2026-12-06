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
    const {above, below, largestGap} = data.fitEvidence;
    return <ExerciseCard title="How well does the line fit?">
        <p>Judge the fit from the vertical gaps between observations and predictions at the same input. Describe their sizes and whether they appear mostly above or below the line.</p>
        <CoordinatePlot scalePoints={[...data.observations, ...data.model.points]} points={data.observations} line={data.model.points}
            gaps={data.residuals} xLabel={xLabel} yLabel={yLabel} />
        {payload.isSolutionView && <WorkedAnswer>
            <p>The largest gap shown is {largestGap} {data.output.unit}. There are {above} observations above the line and {below} below it.</p>
            <p>{above === 0 || below === 0
                ? `The line is a poor fit. It consistently ${below === 0 ? 'underpredicts' : 'overpredicts'} the observations.`
                : 'The gaps are small and appear on both sides across the range, so the line follows the cloud fairly closely.'}</p>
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
