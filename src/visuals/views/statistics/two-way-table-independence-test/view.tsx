import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {TwoWayTableIndependenceTest} from '../two-way-event-tasks.tsx';
import {TwoWayTableIndependenceTestViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const View = withConfig(TwoWayTableIndependenceTestViewSchema, ({payload}: {payload: ViewRenderPayload<'two-way-table-independence-test'>}) =>
    <TwoWayTableIndependenceTest data={payload.problem.data} answer={payload.isSolutionView}/>);

let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<'two-way-table-independence-test'>) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload}/>);
};
