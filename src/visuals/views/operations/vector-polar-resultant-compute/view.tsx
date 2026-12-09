import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {VectorPolarResultantComputeTask} from '../geometric-vector-tasks.tsx';
import {VectorPolarResultantComputeViewSchema} from './spec.ts';
import '../../../../tailwind.css';

type Payload = ViewRenderPayload<'vector-polar-resultant-compute'>;
const View = withConfig(VectorPolarResultantComputeViewSchema, ({payload}: {payload: Payload}) =>
    <VectorPolarResultantComputeTask data={payload.problem.data} answer={payload.isSolutionView} />);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: Payload) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload} />);
};
