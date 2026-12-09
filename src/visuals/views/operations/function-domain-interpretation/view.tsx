import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {HighSchoolFunctionTask} from '../highschool-function-tasks.tsx';
import {FunctionDomainInterpretationViewSchema, type FunctionDomainInterpretationViewConfig} from './spec.ts';
import '../../../../tailwind.css';

type Payload = ViewRenderPayload<'function-domain-interpretation'>;
const View = withConfig(FunctionDomainInterpretationViewSchema, ({payload, config}: {payload: Payload; config: FunctionDomainInterpretationViewConfig}) =>
    <HighSchoolFunctionTask mode="Domain" data={payload.problem.data} answer={payload.isSolutionView} context={config.context} />);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: Payload) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload} />);
};
