import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {QuadraticMethodSolve} from '../quadratic-exercises.tsx';
import {QuadraticMethodSolveViewSchema, type QuadraticMethodSolveViewConfig} from './spec.ts';
import '../../../../tailwind.css';

const View = withConfig(QuadraticMethodSolveViewSchema, ({payload, config}: {payload: ViewRenderPayload<'quadratic-method-solve'>; config: QuadraticMethodSolveViewConfig}) =>
    <QuadraticMethodSolve data={payload.problem.data} answer={payload.isSolutionView} work={config.work!}/>);

let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<'quadratic-method-solve'>) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload}/>);
};
