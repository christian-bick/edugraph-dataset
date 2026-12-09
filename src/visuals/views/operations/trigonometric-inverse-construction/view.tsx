import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {InverseConstructionTask} from '../inverse-function-tasks.tsx';
import {TrigonometricInverseConstructionViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const id = 'trigonometric-inverse-construction';
const View = withConfig(TrigonometricInverseConstructionViewSchema, ({payload}: {payload: ViewRenderPayload<typeof id>}) =>
    <InverseConstructionTask data={payload.problem.data} answer={payload.isSolutionView}/>);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<typeof id>) => {
    const node = document.getElementById('view');
    if (!node) return;
    root ??= createRoot(node);
    root.render(<View payload={payload}/>);
};
