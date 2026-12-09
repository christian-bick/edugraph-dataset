import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {MatrixInvertibilityInfer} from '../matrix-invertibility-tasks.tsx';
import {MatrixInvertibilityInferViewSchema, type MatrixInvertibilityInferViewConfig} from './spec.ts';
import '../../../../tailwind.css';

const View = withConfig(MatrixInvertibilityInferViewSchema, ({payload, config}: {payload: ViewRenderPayload<'matrix-invertibility-infer'>; config: MatrixInvertibilityInferViewConfig}) =>
    <MatrixInvertibilityInfer data={payload.problem.data} answer={payload.isSolutionView} premise={config.premise!}/>);

let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<'matrix-invertibility-infer'>) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload}/>);
};
