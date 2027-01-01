import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {TwoStageConditionTask} from '../two-stage-condition-task.tsx';
import {type ConditionFilterPreviewViewConfig, ConditionFilterPreviewViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'condition-filter-preview';
type Payload = ViewRenderPayload<typeof VIEW_ID>;
export function ConditionFilterPreviewCore({payload, config}: {payload: Payload; config: ConditionFilterPreviewViewConfig}) {
    return <TwoStageConditionTask data={payload.problem.data} representation={config.representation} digital={true}
        answer={payload.isSolutionView} seed={payload.seed} />;
}

const View = withConfig(ConditionFilterPreviewViewSchema, ConditionFilterPreviewCore);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: Payload) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload} />);
};
