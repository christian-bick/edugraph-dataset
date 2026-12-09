import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {RemainderFactorExplanation} from '../polynomial-divisibility.tsx';
import {PolynomialRemainderFactorExplanationViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const View = withConfig(PolynomialRemainderFactorExplanationViewSchema, ({payload}: {
    payload: ViewRenderPayload<'polynomial-remainder-factor-explanation'>;
}) => <RemainderFactorExplanation data={payload.problem.data} answer={payload.isSolutionView}/>);

let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<'polynomial-remainder-factor-explanation'>) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload}/>);
};
