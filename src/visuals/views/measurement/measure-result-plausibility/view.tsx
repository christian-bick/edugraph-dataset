import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {ApproximateMeasureStoryView} from '../approximate-measure-story-view.tsx';
import {type MeasureResultPlausibilityViewConfig, MeasureResultPlausibilityViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'measure-result-plausibility';
const Core = ({payload}: {config: MeasureResultPlausibilityViewConfig; payload: ViewRenderPayload<typeof VIEW_ID>}) =>
    <ApproximateMeasureStoryView viewId={VIEW_ID} task="judge" payload={payload} />;

export const MeasureResultPlausibility = withConfig(MeasureResultPlausibilityViewSchema, Core);

let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        root ??= createRoot(container);
        root.render(<MeasureResultPlausibility payload={payload} />);
    };
}
