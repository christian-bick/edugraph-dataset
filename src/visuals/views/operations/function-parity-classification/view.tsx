import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {HighSchoolFunctionTask} from '../highschool-function-tasks.tsx';
import {FunctionParityClassificationViewSchema, type FunctionParityClassificationViewConfig} from './spec.ts';
import '../../../../tailwind.css';

type Payload = ViewRenderPayload<'function-parity-classification'>;
const View = withConfig(FunctionParityClassificationViewSchema, ({payload, config}: {payload: Payload; config: FunctionParityClassificationViewConfig}) =>
    <HighSchoolFunctionTask mode="Parity" data={payload.problem.data} answer={payload.isSolutionView} presentation={config.presentation} />);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: Payload) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload} />);
};
