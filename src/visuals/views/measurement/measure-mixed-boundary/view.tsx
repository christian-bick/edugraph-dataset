import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {MixedPlaneView} from '../mixed-plane-view.tsx';
import {MeasureMixedBoundaryViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'measure-mixed-boundary';
const MeasureMixedBoundary = withConfig(MeasureMixedBoundaryViewSchema, ({payload}: {payload: ViewRenderPayload<typeof VIEW_ID>}) =>
    <MixedPlaneView payload={payload} measure="perimeter" />
);

let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        root ??= createRoot(container);
        root.render(<MeasureMixedBoundary payload={payload} />);
    };
}
