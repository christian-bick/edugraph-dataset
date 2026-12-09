import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {QuadraticSquareForm} from '../quadratic-exercises.tsx';
import {QuadraticSquareFormViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const View = withConfig(QuadraticSquareFormViewSchema, ({payload}: {payload: ViewRenderPayload<'quadratic-square-form'>}) =>
    <QuadraticSquareForm data={payload.problem.data} answer={payload.isSolutionView}/>);

let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<'quadratic-square-form'>) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload}/>);
};
