import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {ExplainExponentialLogInverse} from '../exponential-logarithm-tasks.tsx';
import {ExplainExponentialLogInverseViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const View = withConfig(ExplainExponentialLogInverseViewSchema, ({payload}: {payload: ViewRenderPayload<'explain-exponential-log-inverse'>}) =>
    <ExplainExponentialLogInverse data={payload.problem.data} answer={payload.isSolutionView}/>);

let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<'explain-exponential-log-inverse'>) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload}/>);
};
