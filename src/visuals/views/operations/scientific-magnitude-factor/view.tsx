import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {ScientificFactorTask} from '../scientific-notation-exercises.tsx';
import {ScientificMagnitudeFactorViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const View = withConfig(ScientificMagnitudeFactorViewSchema, ({payload}: {
    payload: ViewRenderPayload<'scientific-magnitude-factor'>;
}) => <ScientificFactorTask data={payload.problem.data} answer={payload.isSolutionView}/>);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<'scientific-magnitude-factor'>) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload}/>);
};
