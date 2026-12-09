import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {RadianDefinition} from '../arc-sector-tasks.tsx';
import {RadianDefinitionViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const View = withConfig(RadianDefinitionViewSchema, ({payload}: {payload: ViewRenderPayload<'radian-definition'>}) =>
    <RadianDefinition data={payload.problem.data} answer={payload.isSolutionView}/>);

let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<'radian-definition'>) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload}/>);
};
