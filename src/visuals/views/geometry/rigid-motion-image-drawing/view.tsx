import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {RigidMotionImageDrawingTask} from '../plane-point-map-tasks.tsx';
import {RigidMotionImageDrawingViewSchema} from './spec.ts';
import '../../../../tailwind.css';

type Payload = ViewRenderPayload<'rigid-motion-image-drawing'>;
const View = withConfig(RigidMotionImageDrawingViewSchema, ({payload}: {payload: Payload}) =>
    <RigidMotionImageDrawingTask data={payload.problem.data} answer={payload.isSolutionView} />);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: Payload) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload} />);
};
