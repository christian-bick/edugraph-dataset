import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {TheoremConstructionTask} from '../theorem-construction-task.tsx';
import {ConstructWithPythagorasViewSchema, type ConstructWithPythagorasViewConfig} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'construct-with-pythagoras';
const View = withConfig(ConstructWithPythagorasViewSchema, ({payload, config}: {
    payload: ViewRenderPayload<typeof VIEW_ID>; config: ConstructWithPythagorasViewConfig;
}) => <TheoremConstructionTask key={`${payload.seed}-${payload.isSolutionView}`} data={payload.problem.data}
    viewId={VIEW_ID} theorem="pythagoras" digital={config.tool === 'digital'} answer={payload.isSolutionView} />);

let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload} />);
};
