import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {PlanePointFunctionTask} from '../plane-point-map-tasks.tsx';
import {PlaneMapFunctionExplanationViewSchema} from './spec.ts';
import '../../../../tailwind.css';

type Payload = ViewRenderPayload<'plane-map-function-explanation'>;
const View = withConfig(PlaneMapFunctionExplanationViewSchema, ({payload}: {payload: Payload}) =>
    <PlanePointFunctionTask data={payload.problem.data.map} answer={payload.isSolutionView} />);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: Payload) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload} />);
};
