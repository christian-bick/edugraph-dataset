import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isChanceProcessProblem} from '../../../../types/problem-guards/chance-process.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {ChanceObservationTable} from '../chance-observation-table.tsx';
import {InterpretTrialEstimateViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const id = 'interpret-trial-estimate';
type Payload = ViewRenderPayload<typeof id>;

export function InterpretTrialEstimateCore({payload}: {payload: Payload}) {
    const {problem: {data}, isSolutionView} = payload;
    if (!isChanceProcessProblem(data) || data.profile !== 'estimate-observed') {
        throw new ViewValidationError(id, 'Expected recorded rolls and a specified chance event.');
    }
    const {end, hits} = data.log.batches.at(-1)!;
    return <ExerciseCard title="Interpret a trial estimate">
        <p>One number cube was rolled repeatedly under the same conditions. The event of interest is <strong>{data.event.label}</strong>.</p>
        <ChanceObservationTable data={data} />
        <p>Calculate the observed proportion for the event. What does it estimate if the experiment is repeated under the same conditions? Explain what you can say about the next roll.</p>
        {isSolutionView && <WorkedAnswer>
            <p>The event occurred on <strong>{hits} of {end}</strong> rolls. The observed proportion <strong>{hits}/{end}</strong> estimates the probability of {data.event.label} on a roll made under the same conditions.</p>
            <p>That probability describes how often the event is expected over many repetitions. The next roll is still random. The event may occur or fail to occur.</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}

const View = withConfig(InterpretTrialEstimateViewSchema, InterpretTrialEstimateCore);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: Payload) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload} />);
};
