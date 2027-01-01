import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {BehaviorRules, SignEvidence, MonotonicRuns, requireDerivativeBehavior} from '../derivative-behavior-display.tsx';
import {DerivativeMonotonicityViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const viewId = 'derivative-monotonicity';

export function DerivativeMonotonicityCore({payload}: {payload: ViewRenderPayload<typeof viewId>}) {
    const data = requireDerivativeBehavior(viewId, payload.problem.data, 'monotonicity');
    return <ExerciseCard title="Determine where a function increases or decreases">
        <BehaviorRules data={data} />
        <p>Find where f′ is positive or negative. Use its signs to justify the intervals where f increases or decreases, including what happens at an isolated zero.</p>
        {payload.isSolutionView && <WorkedAnswer>
            <SignEvidence data={data} />
            <MonotonicRuns data={data} />
        </WorkedAnswer>}
    </ExerciseCard>;
}

export const DerivativeMonotonicity = withConfig(DerivativeMonotonicityViewSchema, DerivativeMonotonicityCore);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<typeof viewId>) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<DerivativeMonotonicity payload={payload} />);
};
