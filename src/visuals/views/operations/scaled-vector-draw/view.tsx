import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {ScaledVectorDrawTask} from '../scaled-vector-tasks.tsx';
import {ScaledVectorDrawViewSchema} from './spec.ts';
import '../../../../tailwind.css';

type Payload = ViewRenderPayload<'scaled-vector-draw'>;
const View = withConfig(ScaledVectorDrawViewSchema, ({payload}: {payload: Payload}) =>
    <ScaledVectorDrawTask data={payload.problem.data} answer={payload.isSolutionView} />);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: Payload) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload} />);
};
