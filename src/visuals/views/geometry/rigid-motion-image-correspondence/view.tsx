import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {RigidMotionImageCorrespondenceTask} from '../plane-point-map-tasks.tsx';
import {RigidMotionImageCorrespondenceViewSchema} from './spec.ts';
import '../../../../tailwind.css';

type Payload = ViewRenderPayload<'rigid-motion-image-correspondence'>;
const View = withConfig(RigidMotionImageCorrespondenceViewSchema, ({payload}: {payload: Payload}) =>
    <RigidMotionImageCorrespondenceTask data={payload.problem.data} answer={payload.isSolutionView} />);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: Payload) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload} />);
};
