import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {validateProblemData} from '../../../helpers/validation.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {benchmarkRange} from '../measurement-benchmark-format.tsx';
import {MeasureBenchmarkPlausibilityViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const id = 'measure-benchmark-plausibility';
type Payload = ViewRenderPayload<typeof id>;

export function MeasureBenchmarkPlausibilityCore({payload}: {payload: Payload}) {
    const data = payload.problem.data;
    validateProblemData(id, data, ['unit', 'comparison']);
    const {reference, factor, claimed, lower, upper, description} = data.comparison;
    const plausible = lower <= claimed && claimed <= upper;
    return <ExerciseCard title="Check a measurement with a familiar reference">
        <p>{description} Someone estimates the total as <strong>{claimed} {data.unit}</strong>.</p>
        <p>Name a familiar reference and estimate its typical size. Use it to decide whether the proposed total is reasonable, and explain your comparison.</p>
        {payload.isSolutionView && <WorkedAnswer>
            <p>A reference is <strong>{reference.name}</strong>, about {benchmarkRange(reference, data.unit)} in this situation.</p>
            <p>There are about {factor} of these amounts. Multiplying the lower and upper estimates by {factor} gives a total of roughly <strong>{benchmarkRange({low: lower, high: upper}, data.unit)}</strong>.</p>
            <p>{claimed} {data.unit} is {plausible ? 'within' : 'above'} that range. The estimate is <strong>{plausible ? 'reasonable' : 'too large'}</strong> for this reference.</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}

const View = withConfig(MeasureBenchmarkPlausibilityViewSchema, MeasureBenchmarkPlausibilityCore);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: Payload) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload} />);
};
