import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {TrigonometricIdentityTask} from '../trigonometric-identity-task.tsx';
import {TrigonometricIdentityApplicationViewSchema} from './spec.ts';
import '../../../../tailwind.css';

type Payload = ViewRenderPayload<'trigonometric-identity-application'>;
const View = withConfig(TrigonometricIdentityApplicationViewSchema, ({payload}: {payload: Payload}) =>
    <TrigonometricIdentityTask mode="application" data={payload.problem.data} answer={payload.isSolutionView} />);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: Payload) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload} />);
};
