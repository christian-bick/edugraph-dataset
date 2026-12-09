import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {NormalDistributionTask} from '../descriptive-distribution-tasks.tsx';
import {NormalParameterFittingViewSchema} from './spec.ts';
import '../../../../tailwind.css';

type Payload = ViewRenderPayload<'normal-parameter-fitting'>;
const View = withConfig(NormalParameterFittingViewSchema, ({payload}: {payload: Payload}) =>
    <NormalDistributionTask mode="Fit" data={payload.problem.data} answer={payload.isSolutionView} />);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: Payload) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload} />);
};
