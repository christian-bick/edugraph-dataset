import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {SolveExponentialLogInverse} from '../exponential-logarithm-tasks.tsx';
import {SolveExponentialLogInverseViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const View = withConfig(SolveExponentialLogInverseViewSchema, ({payload}: {payload: ViewRenderPayload<'solve-exponential-log-inverse'>}) =>
    <SolveExponentialLogInverse data={payload.problem.data} answer={payload.isSolutionView}/>);

let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<'solve-exponential-log-inverse'>) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload}/>);
};
