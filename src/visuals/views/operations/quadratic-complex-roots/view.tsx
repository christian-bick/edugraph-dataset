import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {QuadraticComplexRoots} from '../quadratic-exercises.tsx';
import {QuadraticComplexRootsViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const View = withConfig(QuadraticComplexRootsViewSchema, ({payload}: {payload: ViewRenderPayload<'quadratic-complex-roots'>}) =>
    <QuadraticComplexRoots data={payload.problem.data} answer={payload.isSolutionView}/>);

let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<'quadratic-complex-roots'>) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload}/>);
};
