import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {VectorSymbolWrite} from '../vector-quantity-tasks.tsx';
import {VectorSymbolWriteViewSchema} from './spec.ts';
import '../../../../tailwind.css';

type Payload = ViewRenderPayload<'vector-symbol-write'>;
const View = withConfig(VectorSymbolWriteViewSchema, ({payload}: {payload: Payload}) =>
    <VectorSymbolWrite data={payload.problem.data} answer={payload.isSolutionView}/>);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: Payload) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload}/>);
};
