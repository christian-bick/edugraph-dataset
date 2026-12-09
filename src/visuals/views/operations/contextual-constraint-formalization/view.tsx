import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {ContextualConstraintTask} from '../contextual-constraint-display.tsx';
import {ContextualConstraintFormalizationViewSchema} from './spec.ts';
import '../../../../tailwind.css';

type Payload = ViewRenderPayload<'contextual-constraint-formalization'>;
const View = withConfig(ContextualConstraintFormalizationViewSchema, ({payload}: {payload: Payload}) =>
    <ContextualConstraintTask data={payload.problem.data} mode="formalization" answer={payload.isSolutionView} />);

let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: Payload) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload} />);
};
