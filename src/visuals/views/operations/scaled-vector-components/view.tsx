import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {ScaledVectorComponentsTask} from '../scaled-vector-tasks.tsx';
import {ScaledVectorComponentsViewSchema} from './spec.ts';
import '../../../../tailwind.css';

type Payload = ViewRenderPayload<'scaled-vector-components'>;
const View = withConfig(ScaledVectorComponentsViewSchema, ({payload}: {payload: Payload}) =>
    <ScaledVectorComponentsTask data={payload.problem.data} answer={payload.isSolutionView} />);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: Payload) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload} />);
};
