import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {PolynomialDivisionRewrite} from '../polynomial-divisibility.tsx';
import {PolynomialDivisionRewriteViewSchema, type PolynomialDivisionRewriteViewConfig} from './spec.ts';
import '../../../../tailwind.css';

const View = withConfig(PolynomialDivisionRewriteViewSchema, ({payload, config}: {
    payload: ViewRenderPayload<'polynomial-division-rewrite'>; config: PolynomialDivisionRewriteViewConfig;
}) => <PolynomialDivisionRewrite data={payload.problem.data} answer={payload.isSolutionView} digital={config.digital}/>);

let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<'polynomial-division-rewrite'>) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload}/>);
};
