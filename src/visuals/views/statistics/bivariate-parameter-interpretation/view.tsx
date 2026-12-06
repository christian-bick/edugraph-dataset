import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isBivariateMeasurementsProblem} from '../../../../types/problem-guards/grade-08-functions-statistics.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {equationText, ExerciseCard, WorkedAnswer} from '../../grade-08-quantitative-display.tsx';
import {MeasurementModelEvidence} from '../bivariate-measurement-display.tsx';
import {BivariateParameterInterpretationViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'bivariate-parameter-interpretation';

export function BivariateParameterInterpretationCore({payload}: {
    payload: ViewRenderPayload<typeof VIEW_ID>;
}) {
    const {data} = payload.problem;
    if (!isBivariateMeasurementsProblem(data)) throw new ViewValidationError(VIEW_ID, 'The problem data does not satisfy its mathematical contract.');
    if (data.profile !== 'parameters') throw new ViewValidationError(VIEW_ID, 'Expected a fitted model and parameter evidence.');
    const {slope, intercept} = data.model;
    return <ExerciseCard title="What do the model parameters mean?">
        <MeasurementModelEvidence data={data} />
        <p>In the fitted model <strong>{equationText(slope, intercept)}</strong>, what do the slope and the value at x = 0 mean for these quantities?</p>
        {payload.isSolutionView && <WorkedAnswer>
            <p>For an additional 1 {data.input.unit}, the model predicts that {data.output.name.toLowerCase()} will {slope > 0 ? 'increase' : 'decrease'} by {Math.abs(slope)} {data.output.unit}.</p>
            <p>The estimate at x = 0 is {intercept} {data.output.unit}. Zero lies outside the measured input interval, so this value extrapolates the fitted line.</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}

export const BivariateParameterInterpretation = withConfig(BivariateParameterInterpretationViewSchema, BivariateParameterInterpretationCore);
let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        if (!root) root = createRoot(container);
        root.render(<BivariateParameterInterpretation payload={payload} />);
    };
}
