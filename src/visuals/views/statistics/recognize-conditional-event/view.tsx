import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {TwoStageConditionTask} from '../two-stage-condition-task.tsx';
import {type RecognizeConditionalEventViewConfig, RecognizeConditionalEventViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'recognize-conditional-event';
type Payload = ViewRenderPayload<typeof VIEW_ID>;
export function RecognizeConditionalEventCore({payload, config}: {payload: Payload; config: RecognizeConditionalEventViewConfig}) {
    return <TwoStageConditionTask data={payload.problem.data} representation={config.representation} digital={false}
        answer={payload.isSolutionView} seed={payload.seed} />;
}

const View = withConfig(RecognizeConditionalEventViewSchema, RecognizeConditionalEventCore);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: Payload) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload} />);
};
