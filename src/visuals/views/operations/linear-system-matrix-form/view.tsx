import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {LinearSystemMatrixForm} from '../matrix-system-tasks.tsx';
import {LinearSystemMatrixFormViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const View = withConfig(LinearSystemMatrixFormViewSchema, ({payload}: {payload: ViewRenderPayload<'linear-system-matrix-form'>}) =>
    <LinearSystemMatrixForm data={payload.problem.data} answer={payload.isSolutionView}/>);

let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<'linear-system-matrix-form'>) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload}/>);
};
