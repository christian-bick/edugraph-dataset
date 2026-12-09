import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {MatrixInverseComputation} from '../matrix-invertibility-tasks.tsx';
import {MatrixInverseComputationViewSchema, type MatrixInverseComputationViewConfig} from './spec.ts';
import '../../../../tailwind.css';

const View = withConfig(MatrixInverseComputationViewSchema, ({payload, config}: {payload: ViewRenderPayload<'matrix-inverse-computation'>; config: MatrixInverseComputationViewConfig}) =>
    <MatrixInverseComputation data={payload.problem.data} answer={payload.isSolutionView} tool={config.tool!}/>);

let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<'matrix-inverse-computation'>) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload}/>);
};
