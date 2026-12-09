import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {SpecialTriangleValueDerivationTask} from '../right-triangle-ratio-tasks.tsx';
import {SpecialTriangleValueDerivationViewSchema} from './spec.ts';
import '../../../../tailwind.css';

type Payload = ViewRenderPayload<'special-triangle-value-derivation'>;
const View = withConfig(SpecialTriangleValueDerivationViewSchema, ({payload}: {payload: Payload}) =>
    <SpecialTriangleValueDerivationTask data={payload.problem.data} answer={payload.isSolutionView} />);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: Payload) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload} />);
};
