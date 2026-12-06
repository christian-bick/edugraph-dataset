import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isBivariateMeasurementsProblem} from '../../../../types/problem-guards/grade-08-functions-statistics.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {CoordinatePlot, ExerciseCard, NumberPairsTable, WorkedAnswer} from '../../grade-08-quantitative-display.tsx';
import {measurementLabel} from '../bivariate-measurement-display.tsx';
import {ScatterPlotConstructionViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'scatter-plot-construction';

export function ScatterPlotConstructionCore({payload}: {
    payload: ViewRenderPayload<typeof VIEW_ID>;
}) {
    const {data} = payload.problem;
    if (!isBivariateMeasurementsProblem(data)) throw new ViewValidationError(VIEW_ID, 'The problem data does not satisfy its mathematical contract.');
    if (data.profile !== 'paired') throw new ViewValidationError(VIEW_ID, 'Expected a paired-measurement draw.');
    const xLabel = measurementLabel(data.input), yLabel = measurementLabel(data.output);
    return <ExerciseCard title="Construct a scatter plot">
        <p>Each row gives two measurements of the same observation. Plot one point for each row, keeping the values paired.</p>
        <div className="grid grid-cols-[auto_1fr] items-start gap-3">
            <NumberPairsTable points={data.observations} xLabel={xLabel} yLabel={yLabel} />
            <CoordinatePlot scalePoints={data.observations} points={payload.isSolutionView ? data.observations : []} xLabel={xLabel} yLabel={yLabel} />
        </div>
        {payload.isSolutionView && <WorkedAnswer>Read {xLabel.toLowerCase()} horizontally and {yLabel.toLowerCase()} vertically. The points reproduce the measurement pairs in the table.</WorkedAnswer>}
    </ExerciseCard>;
}

export const ScatterPlotConstruction = withConfig(ScatterPlotConstructionViewSchema, ScatterPlotConstructionCore);
let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        if (!root) root = createRoot(container);
        root.render(<ScatterPlotConstruction payload={payload} />);
    };
}
