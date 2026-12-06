import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {ScientificMagnitudeTask} from '../scientific-notation-exercises.tsx';
import {ScientificMagnitudeEstimationViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const View = withConfig(ScientificMagnitudeEstimationViewSchema, ({payload}: {
    payload: ViewRenderPayload<'scientific-magnitude-estimation'>;
}) => <ScientificMagnitudeTask data={payload.problem.data} answer={payload.isSolutionView}/>);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<'scientific-magnitude-estimation'>) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload}/>);
};
