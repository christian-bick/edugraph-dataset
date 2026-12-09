import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import {withConfig} from '../../withConfig.tsx';
import {NormalDistributionTask} from '../descriptive-distribution-tasks.tsx';
import {NormalAreaPercentagesViewSchema} from './spec.ts';
import '../../../../tailwind.css';

type Payload = ViewRenderPayload<'normal-area-percentages'>;
const View = withConfig(NormalAreaPercentagesViewSchema, ({payload, config}: {payload: Payload; config: ConfigFromSchema<typeof NormalAreaPercentagesViewSchema>}) =>
    <NormalDistributionTask mode="Area" data={payload.problem.data} answer={payload.isSolutionView} technology={config.technology} />);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: Payload) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload} />);
};
