import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {MixedSystemAlgebraicSolve} from '../mixed-system-tasks.tsx';
import {MixedSystemAlgebraicSolveViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const View = withConfig(MixedSystemAlgebraicSolveViewSchema, ({payload}: {payload: ViewRenderPayload<'mixed-system-algebraic-solve'>}) =>
    <MixedSystemAlgebraicSolve data={payload.problem.data} answer={payload.isSolutionView}/>);

let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<'mixed-system-algebraic-solve'>) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload}/>);
};
