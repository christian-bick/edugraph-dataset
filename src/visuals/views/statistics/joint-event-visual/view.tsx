import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {TwoStageJointTask} from '../two-stage-joint-task.tsx';
import {type JointEventVisualViewConfig, JointEventVisualViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'joint-event-visual';
type Payload = ViewRenderPayload<typeof VIEW_ID>;
export function JointEventVisualCore({payload, config}: {payload: Payload; config: JointEventVisualViewConfig}) {
    return <TwoStageJointTask data={payload.problem.data} representation={config.representation} digital={false}
        answer={payload.isSolutionView} seed={payload.seed} />;
}

const View = withConfig(JointEventVisualViewSchema, JointEventVisualCore);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: Payload) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload} />);
};
