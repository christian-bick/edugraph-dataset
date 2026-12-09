import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {ComplexPolynomialIdentityRewriteTask} from '../complex-polynomial-identities.tsx';
import {ComplexPolynomialIdentityRewriteViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const id = 'complex-polynomial-identity-rewrite';
const View = withConfig(ComplexPolynomialIdentityRewriteViewSchema, ({payload}: {payload: ViewRenderPayload<typeof id>}) =>
    <ComplexPolynomialIdentityRewriteTask data={payload.problem.data} answer={payload.isSolutionView}/>);

let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<typeof id>) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload}/>);
};
