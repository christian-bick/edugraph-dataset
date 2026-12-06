import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isBivariateMeasurementsProblem} from '../../../../types/problem-guards/grade-08-functions-statistics.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {CoordinatePlot, ExerciseCard, WorkedAnswer} from '../../grade-08-quantitative-display.tsx';
import {measurementLabel} from '../bivariate-measurement-display.tsx';
import {LinearModelApplicabilityViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'linear-model-applicability';

export function LinearModelApplicabilityCore({payload}: {
    payload: ViewRenderPayload<typeof VIEW_ID>;
}) {
    const {data} = payload.problem;
    if (!isBivariateMeasurementsProblem(data)) throw new ViewValidationError(VIEW_ID, 'The problem data does not satisfy its mathematical contract.');
    if (data.profile !== 'linear-model') throw new ViewValidationError(VIEW_ID, 'Expected a model-applicability draw.');
    const firstLinear = (payload.seed & 1) === 0;
    const cases = firstLinear ? [data.observations, data.curvedComparison] : [data.curvedComparison, data.observations];
    const xLabel = measurementLabel(data.input), yLabel = measurementLabel(data.output);
    return <ExerciseCard title="When is a straight line reasonable?">
        <p>For which set of observed pairs is a straight-line model a reasonable choice? Describe what the points show.</p>
        <div className="grid grid-cols-2 gap-3">{cases.map((points, index) => <section key={index}>
            <h2 className="font-semibold">Set {index + 1}</h2>
            <CoordinatePlot scalePoints={cases.flat()} points={points} xLabel={xLabel} yLabel={yLabel} />
        </section>)}</div>
        {payload.isSolutionView && <WorkedAnswer>
            Set {firstLinear ? 1 : 2} is approximately straight. Its points vary around a line.
            The other set bends, so a line would miss the systematic change in its shape.
        </WorkedAnswer>}
    </ExerciseCard>;
}

export const LinearModelApplicability = withConfig(LinearModelApplicabilityViewSchema, LinearModelApplicabilityCore);
let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        if (!root) root = createRoot(container);
        root.render(<LinearModelApplicability payload={payload} />);
    };
}
