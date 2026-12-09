import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {EquationGraphSolutionSet} from '../equation-locus-task.tsx';
import {EquationGraphSolutionSetViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const View = withConfig(EquationGraphSolutionSetViewSchema, ({payload}: {payload: ViewRenderPayload<'equation-graph-solution-set'>}) =>
    <EquationGraphSolutionSet data={payload.problem.data} answer={payload.isSolutionView}/>);

let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<'equation-graph-solution-set'>) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload}/>);
};
