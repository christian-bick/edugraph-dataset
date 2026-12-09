import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {FunctionIntervalRateTask} from '../function-interval-rate-task.tsx';
import {FunctionAverageRateCalculationViewSchema, type FunctionAverageRateCalculationViewConfig} from './spec.ts';
import '../../../../tailwind.css';

type Payload = ViewRenderPayload<'function-average-rate-calculation'>;
const View = withConfig(FunctionAverageRateCalculationViewSchema, ({payload, config}: {payload: Payload; config: FunctionAverageRateCalculationViewConfig}) =>
    <FunctionIntervalRateTask mode="Calculate" data={payload.problem.data} answer={payload.isSolutionView} presentation={config.presentation} />);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: Payload) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload} />);
};
