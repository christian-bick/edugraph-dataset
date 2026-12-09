import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {TrigonometricSolutionInterpretationTask} from '../trigonometric-model-tasks.tsx';
import {TrigonometricSolutionInterpretationViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const id = 'trigonometric-solution-interpretation';
const View = withConfig(TrigonometricSolutionInterpretationViewSchema, ({payload}: {payload: ViewRenderPayload<typeof id>}) =>
    <TrigonometricSolutionInterpretationTask data={payload.problem.data} answer={payload.isSolutionView}/>);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<typeof id>) => {
    const node = document.getElementById('view');
    if (!node) return;
    root ??= createRoot(node);
    root.render(<View payload={payload}/>);
};
