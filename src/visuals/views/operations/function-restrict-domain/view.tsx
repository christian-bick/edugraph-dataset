import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {FunctionRestrictDomainTask} from '../inverse-function-tasks.tsx';
import {FunctionRestrictDomainViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const id = 'function-restrict-domain';
const View = withConfig(FunctionRestrictDomainViewSchema, ({payload}: {payload: ViewRenderPayload<typeof id>}) =>
    <FunctionRestrictDomainTask data={payload.problem.data} answer={payload.isSolutionView}/>);

let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<typeof id>) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload}/>);
};
