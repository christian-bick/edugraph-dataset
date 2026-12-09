import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import {withConfig} from '../../withConfig.tsx';
import {FiniteRandomVariableTask} from '../random-variable-tasks.tsx';
import {ProbabilityDistributionGraphViewSchema} from './spec.ts';
import '../../../../tailwind.css';

type Payload = ViewRenderPayload<'probability-distribution-graph'>;
const View = withConfig(ProbabilityDistributionGraphViewSchema, ({payload, config}: {payload: Payload; config: ConfigFromSchema<typeof ProbabilityDistributionGraphViewSchema>}) =>
    <FiniteRandomVariableTask mode="Graph" data={payload.problem.data} answer={payload.isSolutionView} presentation={config.presentation} />);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: Payload) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload} />);
};
