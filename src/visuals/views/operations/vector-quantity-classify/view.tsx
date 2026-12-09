import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {VectorQuantityClassify} from '../vector-quantity-tasks.tsx';
import {VectorQuantityClassifyViewSchema} from './spec.ts';
import '../../../../tailwind.css';

type Payload = ViewRenderPayload<'vector-quantity-classify'>;
const View = withConfig(VectorQuantityClassifyViewSchema, ({payload}: {payload: Payload}) =>
    <VectorQuantityClassify data={payload.problem.data} answer={payload.isSolutionView} seed={payload.seed}/>);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: Payload) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload}/>);
};
