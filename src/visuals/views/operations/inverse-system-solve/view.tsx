import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {InverseSystemSolve} from '../matrix-system-tasks.tsx';
import {InverseSystemSolveViewSchema, type InverseSystemSolveViewConfig} from './spec.ts';
import '../../../../tailwind.css';

const View = withConfig(InverseSystemSolveViewSchema, ({payload, config}: {payload: ViewRenderPayload<'inverse-system-solve'>; config: InverseSystemSolveViewConfig}) =>
    <InverseSystemSolve data={payload.problem.data} answer={payload.isSolutionView} tool={config.tool!}/>);

let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<'inverse-system-solve'>) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload}/>);
};
