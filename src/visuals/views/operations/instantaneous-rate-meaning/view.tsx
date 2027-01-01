import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {LocalRateContextLine, localRateContext, requireLocalRate} from '../local-rate-display.tsx';
import {signedInteger} from '../polynomial-operation-display.tsx';
import {InstantaneousRateMeaningViewSchema, type InstantaneousRateMeaningViewConfig} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'instantaneous-rate-meaning';

export function InstantaneousRateMeaningCore({payload}: {
    payload: ViewRenderPayload<typeof VIEW_ID>; config: InstantaneousRateMeaningViewConfig;
}) {
    const data = requireLocalRate(VIEW_ID, payload.problem.data, 'instantaneous-meaning');
    const {quantity, unit, time, rateUnit} = localRateContext(data);
    const rate = data.derivative.atInput;
    return <ExerciseCard title="Interpret the rate at one instant">
        <LocalRateContextLine data={data} />
        <p className="font-serif text-xl">f′({data.at}) = {signedInteger(rate)} {rateUnit}</p>
        <p>Explain what the sign and magnitude tell you about the {quantity} at t = {data.at} {time}.</p>
        {payload.isSolutionView && <WorkedAnswer>
            {rate === 0 ? <p>The {quantity} has rate 0 {rateUnit}, meaning it has zero instantaneous change at this moment.</p>
                : <p>The {quantity} is {rate > 0 ? 'increasing' : 'decreasing'} at {Math.abs(rate)} {rateUnit} at this moment.
                    The magnitude gives the local change in {unit} per unit of time.</p>}
        </WorkedAnswer>}
    </ExerciseCard>;
}

export const InstantaneousRateMeaning = withConfig(InstantaneousRateMeaningViewSchema, InstantaneousRateMeaningCore);
let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        if (!root) root = createRoot(container);
        root.render(<InstantaneousRateMeaning payload={payload} />);
    };
}
