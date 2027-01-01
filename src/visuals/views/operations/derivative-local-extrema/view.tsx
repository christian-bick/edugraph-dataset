import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {BehaviorRules, SignEvidence, LocalExtrema, requireDerivativeBehavior} from '../derivative-behavior-display.tsx';
import {DerivativeLocalExtremaViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const viewId = 'derivative-local-extrema';

export function DerivativeLocalExtremaCore({payload}: {payload: ViewRenderPayload<typeof viewId>}) {
    const data = requireDerivativeBehavior(viewId, payload.problem.data, 'local-extrema');
    return <ExerciseCard title="Find and justify the local extrema">
        <BehaviorRules data={data} />
        <p>Find every critical input and inspect the sign of f′ on each side. Give the input, value and type for every local extremum. Explain any rejected candidate.</p>
        {payload.isSolutionView && <WorkedAnswer>
            <SignEvidence data={data} />
            <LocalExtrema data={data} />
        </WorkedAnswer>}
    </ExerciseCard>;
}

export const DerivativeLocalExtrema = withConfig(DerivativeLocalExtremaViewSchema, DerivativeLocalExtremaCore);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<typeof viewId>) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<DerivativeLocalExtrema payload={payload} />);
};
