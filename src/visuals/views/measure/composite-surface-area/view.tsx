import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {CompositePrismSurfaceBody} from '../composite-prism-surface-view.tsx';
import {CompositeSurfaceAreaViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'composite-surface-area';

export function CompositeSurfaceAreaCore({payload}: {payload: ViewRenderPayload<typeof VIEW_ID>}) {
    return <CompositePrismSurfaceBody viewId={VIEW_ID} data={payload.problem.data} story={false} isSolutionView={payload.isSolutionView} />;
}

export const CompositeSurfaceAreaView = withConfig(CompositeSurfaceAreaViewSchema, CompositeSurfaceAreaCore);

let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
    const container = document.getElementById('view');
    if (container) {
        root ??= createRoot(container);
        root.render(<CompositeSurfaceAreaView payload={payload} />);
    }
};
