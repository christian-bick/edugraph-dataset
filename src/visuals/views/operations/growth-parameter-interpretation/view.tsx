import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {GrowthParameterInterpretationTask} from '../growth-model-tasks.tsx';
import {GrowthParameterInterpretationViewSchema} from './spec.ts';
import '../../../../tailwind.css';

type Payload = ViewRenderPayload<'growth-parameter-interpretation'>;
const View = withConfig(GrowthParameterInterpretationViewSchema, ({payload}: {payload: Payload}) =>
    <GrowthParameterInterpretationTask data={payload.problem.data} answer={payload.isSolutionView} />);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: Payload) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload} />);
};
