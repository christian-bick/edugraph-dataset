import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {PolynomialFactorTest} from '../polynomial-divisibility.tsx';
import {PolynomialFactorTestViewSchema, type PolynomialFactorTestViewConfig} from './spec.ts';
import '../../../../tailwind.css';

const View = withConfig(PolynomialFactorTestViewSchema, ({payload, config}: {
    payload: ViewRenderPayload<'polynomial-factor-test'>; config: PolynomialFactorTestViewConfig;
}) => <PolynomialFactorTest data={payload.problem.data} answer={payload.isSolutionView} direction={config.direction}/>);

let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<'polynomial-factor-test'>) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload}/>);
};
