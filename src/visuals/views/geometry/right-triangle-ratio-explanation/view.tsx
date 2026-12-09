import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {RightTriangleRatioExplanationTask} from '../right-triangle-ratio-tasks.tsx';
import {RightTriangleRatioExplanationViewSchema} from './spec.ts';
import '../../../../tailwind.css';

type Payload = ViewRenderPayload<'right-triangle-ratio-explanation'>;
const View = withConfig(RightTriangleRatioExplanationViewSchema, ({payload}: {payload: Payload}) =>
    <RightTriangleRatioExplanationTask data={payload.problem.data} answer={payload.isSolutionView}
        complement={payload.problem.data.cofunctionWitness !== null} />);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: Payload) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload} />);
};
