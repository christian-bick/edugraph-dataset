import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {ContextualFunctionFeatureTask} from '../contextual-function-feature-task.tsx';
import {ContextualFunctionFeatureSketchViewSchema} from './spec.ts';
import '../../../../tailwind.css';

type Payload = ViewRenderPayload<'contextual-function-feature-sketch'>;
const View = withConfig(ContextualFunctionFeatureSketchViewSchema, ({payload}: {payload: Payload}) =>
    <ContextualFunctionFeatureTask mode="Sketch" data={payload.problem.data} answer={payload.isSolutionView} />);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: Payload) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload} />);
};
