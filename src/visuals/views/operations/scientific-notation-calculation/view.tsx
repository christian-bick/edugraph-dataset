import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {ScientificCalculationTask} from '../scientific-notation-exercises.tsx';
import {ScientificNotationCalculationViewSchema, type ScientificNotationCalculationViewConfig} from './spec.ts';
import '../../../../tailwind.css';

const View = withConfig(ScientificNotationCalculationViewSchema, ({payload, config}: {
    payload: ViewRenderPayload<'scientific-notation-calculation'>;
    config: ScientificNotationCalculationViewConfig;

}) => <ScientificCalculationTask data={payload.problem.data} answer={payload.isSolutionView} mixed={config.mixedNotation ?? false}/>);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<'scientific-notation-calculation'>) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload}/>);
};
