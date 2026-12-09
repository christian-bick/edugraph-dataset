import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {UnitCirclePropertyExplanationTask} from '../unit-circle-tasks.tsx';
import {UnitCirclePropertyExplanationViewSchema} from './spec.ts';
import '../../../../tailwind.css';

type Payload = ViewRenderPayload<'unit-circle-property-explanation'>;
const View = withConfig(UnitCirclePropertyExplanationViewSchema, ({payload}: {payload: Payload}) =>
    <UnitCirclePropertyExplanationTask data={payload.problem.data} answer={payload.isSolutionView} />);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: Payload) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload} />);
};
