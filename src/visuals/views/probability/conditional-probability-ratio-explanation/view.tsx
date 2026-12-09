import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {TwoEventProbabilityTask} from '../two-event-probability-tasks.tsx';
import {ConditionalProbabilityRatioExplanationViewSchema} from './spec.ts';
import '../../../../tailwind.css';

type Payload = ViewRenderPayload<'conditional-probability-ratio-explanation'>;
const View = withConfig(ConditionalProbabilityRatioExplanationViewSchema, ({payload}: {payload: Payload}) =>
    <TwoEventProbabilityTask mode="ConditionalRatio" data={payload.problem.data} answer={payload.isSolutionView} />);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: Payload) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload} />);
};
