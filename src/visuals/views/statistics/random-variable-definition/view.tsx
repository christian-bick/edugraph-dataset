import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {FiniteRandomVariableTask} from '../random-variable-tasks.tsx';
import {RandomVariableDefinitionViewSchema} from './spec.ts';
import '../../../../tailwind.css';

type Payload = ViewRenderPayload<'random-variable-definition'>;
const View = withConfig(RandomVariableDefinitionViewSchema, ({payload}: {payload: Payload}) =>
    <FiniteRandomVariableTask mode="Define" data={payload.problem.data} answer={payload.isSolutionView} />);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: Payload) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload} />);
};
