import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {ExtraneousSolutionExample} from '../restricted-equations.tsx';
import {ExtraneousSolutionExampleViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const View = withConfig(ExtraneousSolutionExampleViewSchema, ({payload}: {payload: ViewRenderPayload<'extraneous-solution-example'>}) =>
    <ExtraneousSolutionExample data={payload.problem.data} answer={payload.isSolutionView}/>);

let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<'extraneous-solution-example'>) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload}/>);
};
