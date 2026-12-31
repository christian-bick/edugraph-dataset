import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {LandmarkLayoutView} from '../landmark-layout-view.tsx';
import {type LandmarkRouteViewConfig, LandmarkRouteViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'landmark-route';
const Core = ({payload}: {config: LandmarkRouteViewConfig; payload: ViewRenderPayload<typeof VIEW_ID>}) =>
    <LandmarkLayoutView viewId={VIEW_ID} task="route" payload={payload} />;

export const LandmarkRoute = withConfig(LandmarkRouteViewSchema, Core);

let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        root ??= createRoot(container);
        root.render(<LandmarkRoute payload={payload} />);
    };
}
