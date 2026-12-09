import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {ConicEquationDerivation} from '../coordinate-conic-tasks.tsx';
import {ConicEquationDerivationViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const View = withConfig(ConicEquationDerivationViewSchema, ({payload}: {payload: ViewRenderPayload<'conic-equation-derivation'>}) =>
    <ConicEquationDerivation data={payload.problem.data} answer={payload.isSolutionView}/>);

let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<'conic-equation-derivation'>) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload}/>);
};
