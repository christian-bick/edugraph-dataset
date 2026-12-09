import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {FiniteRandomVariableTask} from '../random-variable-tasks.tsx';
import {DiscreteDistributionConstructionViewSchema} from './spec.ts';
import '../../../../tailwind.css';

type Payload = ViewRenderPayload<'discrete-distribution-construction'>;
const View = withConfig(DiscreteDistributionConstructionViewSchema, ({payload}: {payload: Payload}) =>
    <FiniteRandomVariableTask mode="Distribution" data={payload.problem.data} answer={payload.isSolutionView} />);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: Payload) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload} />);
};
