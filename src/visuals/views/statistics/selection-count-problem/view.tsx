import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {SelectionCountProblem} from '../combinatorial-event-tasks.tsx';
import {SelectionCountProblemViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const View = withConfig(SelectionCountProblemViewSchema, ({payload}: {payload: ViewRenderPayload<'selection-count-problem'>}) =>
    <SelectionCountProblem data={payload.problem.data} answer={payload.isSolutionView}/>);

let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<'selection-count-problem'>) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload}/>);
};
