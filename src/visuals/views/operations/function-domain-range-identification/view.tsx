import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {FunctionDomainRangeTask} from '../function-notation-tasks.tsx';
import {FunctionDomainRangeIdentificationViewSchema} from './spec.ts';
import '../../../../tailwind.css';

type Payload = ViewRenderPayload<'function-domain-range-identification'>;
const View = withConfig(FunctionDomainRangeIdentificationViewSchema, ({payload}: {payload: Payload}) =>
    <FunctionDomainRangeTask data={payload.problem.data} answer={payload.isSolutionView} />);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: Payload) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload} />);
};
