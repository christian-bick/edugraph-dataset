import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {GroupedGardenArea} from '../grouped-garden-area.tsx';
import {GroupedQuantityProductViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'grouped-quantity-product';
const View = withConfig(GroupedQuantityProductViewSchema, ({payload}: {payload: ViewRenderPayload<typeof VIEW_ID>}) =>
    <GroupedGardenArea data={payload.problem.data} viewId={VIEW_ID} rewrite={false} answer={payload.isSolutionView} />);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload} />);
};
