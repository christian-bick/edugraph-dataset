import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {ComparativeDistributionTask} from '../descriptive-distribution-tasks.tsx';
import {DistributionSummaryComparisonViewSchema} from './spec.ts';
import '../../../../tailwind.css';

type Payload = ViewRenderPayload<'distribution-summary-comparison'>;
const View = withConfig(DistributionSummaryComparisonViewSchema, ({payload}: {payload: Payload}) =>
    <ComparativeDistributionTask mode="Compare" data={payload.problem.data} answer={payload.isSolutionView} />);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: Payload) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload} />);
};
