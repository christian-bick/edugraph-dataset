import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {CorrelationInterpretationTask} from '../bivariate-model-study.tsx';
import {LinearCorrelationInterpretationViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const id = 'linear-correlation-interpretation';
const View = withConfig(LinearCorrelationInterpretationViewSchema, ({payload}: {payload: ViewRenderPayload<typeof id>}) =>
    <CorrelationInterpretationTask data={payload.problem.data} answer={payload.isSolutionView}/>);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<typeof id>) => {
    const node = document.getElementById('view');
    if (!node) return;
    root ??= createRoot(node);
    root.render(<View payload={payload}/>);
};
