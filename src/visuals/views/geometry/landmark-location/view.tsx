import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {LandmarkLayoutView} from '../landmark-layout-view.tsx';
import {type LandmarkLocationViewConfig, LandmarkLocationViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'landmark-location';
const Core = ({payload}: {config: LandmarkLocationViewConfig; payload: ViewRenderPayload<typeof VIEW_ID>}) =>
    <LandmarkLayoutView viewId={VIEW_ID} task="location" payload={payload} />;

export const LandmarkLocation = withConfig(LandmarkLocationViewSchema, Core);

let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        root ??= createRoot(container);
        root.render(<LandmarkLocation payload={payload} />);
    };
}
