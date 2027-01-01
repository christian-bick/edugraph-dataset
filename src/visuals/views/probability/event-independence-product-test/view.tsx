import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {BinaryStageIndependenceTask} from '../binary-stage-independence-task.tsx';
import {TwoEventProbabilityTask} from '../two-event-probability-tasks.tsx';
import {EventIndependenceProductTestViewSchema} from './spec.ts';
import '../../../../tailwind.css';

type Payload = ViewRenderPayload<'event-independence-product-test'>;
export function EventIndependenceProductTestCore({payload}: {payload: Payload}) {
    const {problem: {data}, isSolutionView} = payload;
    return data.profile === 'stage-independence' ? <BinaryStageIndependenceTask data={data} answer={isSolutionView} />
        : <TwoEventProbabilityTask mode="IndependenceProduct" data={data} answer={isSolutionView} />;
}
const View = withConfig(EventIndependenceProductTestViewSchema, EventIndependenceProductTestCore);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: Payload) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload} />);
};
