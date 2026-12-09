import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {InvertibleFunctionPreimageTask} from '../inverse-function-tasks.tsx';
import {InvertibleFunctionPreimageViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const id = 'invertible-function-preimage';
const View = withConfig(InvertibleFunctionPreimageViewSchema, ({payload}: {payload: ViewRenderPayload<typeof id>}) =>
    <InvertibleFunctionPreimageTask data={payload.problem.data} answer={payload.isSolutionView}/>);

let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<typeof id>) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload}/>);
};
