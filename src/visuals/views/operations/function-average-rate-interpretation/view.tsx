import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {FunctionIntervalRateTask} from '../function-interval-rate-task.tsx';
import {FunctionAverageRateInterpretationViewSchema, type FunctionAverageRateInterpretationViewConfig} from './spec.ts';
import '../../../../tailwind.css';

type Payload = ViewRenderPayload<'function-average-rate-interpretation'>;
const View = withConfig(FunctionAverageRateInterpretationViewSchema, ({payload, config}: {payload: Payload; config: FunctionAverageRateInterpretationViewConfig}) =>
    <FunctionIntervalRateTask mode="Interpret" data={payload.problem.data} answer={payload.isSolutionView} presentation={config.presentation} />);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: Payload) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload} />);
};
