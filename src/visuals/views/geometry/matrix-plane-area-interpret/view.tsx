import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {MatrixPlaneAreaInterpretTask} from '../plane-matrix-map-tasks.tsx';
import {MatrixPlaneAreaInterpretViewSchema} from './spec.ts';
import '../../../../tailwind.css';

type Payload = ViewRenderPayload<'matrix-plane-area-interpret'>;
const View = withConfig(MatrixPlaneAreaInterpretViewSchema, ({payload}: {payload: Payload}) =>
    <MatrixPlaneAreaInterpretTask data={payload.problem.data} answer={payload.isSolutionView} />);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: Payload) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload} />);
};
