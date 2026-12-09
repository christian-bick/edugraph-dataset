import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {CirclePerimeterTask} from '../solid-volume-argument-tasks.tsx';
import {CircleCircumferenceDerivationViewSchema} from './spec.ts';
import '../../../../tailwind.css';

type Payload = ViewRenderPayload<'circle-circumference-derivation'>;
const View = withConfig(CircleCircumferenceDerivationViewSchema, ({payload}: {payload: Payload}) =>
    <CirclePerimeterTask data={payload.problem.data} answer={payload.isSolutionView} />);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: Payload) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload} />);
};
