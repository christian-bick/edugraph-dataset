import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {CorrelationComputationTask} from '../bivariate-model-study.tsx';
import {TechnologyCorrelationComputationViewSchema, type TechnologyCorrelationComputationViewConfig as Config} from './spec.ts';
import '../../../../tailwind.css';

const id = 'technology-correlation-computation';
const View = withConfig(TechnologyCorrelationComputationViewSchema, ({payload, config}: {payload: ViewRenderPayload<typeof id>; config: Config}) =>
    <CorrelationComputationTask data={payload.problem.data} answer={payload.isSolutionView} tool={config.tool!}/>);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<typeof id>) => {
    const node = document.getElementById('view');
    if (!node) return;
    root ??= createRoot(node);
    root.render(<View payload={payload}/>);
};
