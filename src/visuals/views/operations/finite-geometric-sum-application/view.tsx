import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {FiniteSumApplicationTask} from '../indexed-sequence-tasks.tsx';
import {FiniteGeometricSumApplicationViewSchema, type FiniteGeometricSumApplicationViewConfig} from './spec.ts';
import '../../../../tailwind.css';

type Payload = ViewRenderPayload<'finite-geometric-sum-application'>;
const View = withConfig(FiniteGeometricSumApplicationViewSchema, ({payload, config}: {payload: Payload; config: FiniteGeometricSumApplicationViewConfig}) =>
    <FiniteSumApplicationTask data={payload.problem.data} answer={payload.isSolutionView} contextual={config.contextual ?? false} />);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: Payload) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload} />);
};
