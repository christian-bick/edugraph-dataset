import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {NormalDistributionTask} from '../descriptive-distribution-tasks.tsx';
import {NormalModelApplicabilityViewSchema} from './spec.ts';
import '../../../../tailwind.css';

type Payload = ViewRenderPayload<'normal-model-applicability'>;
const View = withConfig(NormalModelApplicabilityViewSchema, ({payload}: {payload: Payload}) =>
    <NormalDistributionTask mode="Assess" data={payload.problem.data} answer={payload.isSolutionView} />);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: Payload) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload} />);
};
