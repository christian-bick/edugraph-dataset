import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {ContextualFunctionFeatureTask} from '../contextual-function-feature-task.tsx';
import {ContextualFunctionFeatureInterpretationViewSchema, type ContextualFunctionFeatureInterpretationViewConfig} from './spec.ts';
import '../../../../tailwind.css';

type Payload = ViewRenderPayload<'contextual-function-feature-interpretation'>;
const View = withConfig(ContextualFunctionFeatureInterpretationViewSchema, ({payload, config}: {payload: Payload; config: ContextualFunctionFeatureInterpretationViewConfig}) =>
    <ContextualFunctionFeatureTask mode="Read" data={payload.problem.data} answer={payload.isSolutionView} presentation={config.presentation} />);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: Payload) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload} />);
};
