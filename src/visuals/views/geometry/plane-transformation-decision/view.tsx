import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {PlaneTransformationDecisionTask} from '../plane-point-map-tasks.tsx';
import {PlaneTransformationDecisionViewSchema} from './spec.ts';
import '../../../../tailwind.css';

type Payload = ViewRenderPayload<'plane-transformation-decision'>;
const View = withConfig(PlaneTransformationDecisionViewSchema, ({payload}: {payload: Payload}) =>
    <PlaneTransformationDecisionTask data={payload.problem.data} answer={payload.isSolutionView} />);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: Payload) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload} />);
};
