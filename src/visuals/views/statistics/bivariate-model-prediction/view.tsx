import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isBivariateModelObservationProblem} from '../../../../types/problem-guards/functions-and-bivariate-statistics.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {equationText, ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {MeasurementModelEvidence} from '../bivariate-measurement-display.tsx';
import {ExponentialPredictionTask} from '../bivariate-model-study.tsx';
import {BivariateModelPredictionViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'bivariate-model-prediction';

export function BivariateModelPredictionCore({payload}: {
    payload: ViewRenderPayload<typeof VIEW_ID>;
}) {
    const {data} = payload.problem;
    if (!isBivariateModelObservationProblem(data)) throw new ViewValidationError(VIEW_ID, 'The problem data does not satisfy its mathematical contract.');
    if (data.profile === 'predict-exponential') return <ExponentialPredictionTask data={data} answer={payload.isSolutionView}/>;
    const {input, output} = data.prediction;
    return <ExerciseCard title="Predict a measurement">
        <MeasurementModelEvidence data={data} />
        <p>Use <strong>{equationText(data.model.slope, data.model.intercept)}</strong> to estimate {data.output.name.toLowerCase()} when x = {input} {data.input.unit}.</p>
        {payload.isSolutionView && <WorkedAnswer>
            y = {data.model.slope} × {input} + ({data.model.intercept}) = {output}. The predicted value is {output} {data.output.unit}.
        </WorkedAnswer>}
    </ExerciseCard>;
}

export const BivariateModelPrediction = withConfig(BivariateModelPredictionViewSchema, BivariateModelPredictionCore);
let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        if (!root) root = createRoot(container);
        root.render(<BivariateModelPrediction payload={payload} />);
    };
}
