import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {ApproximateMeasureStoryView} from '../approximate-measure-story-view.tsx';
import {type MeasureApproximateResultViewConfig, MeasureApproximateResultViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'measure-approximate-result';
const Core = ({payload}: {config: MeasureApproximateResultViewConfig; payload: ViewRenderPayload<typeof VIEW_ID>}) =>
    <ApproximateMeasureStoryView viewId={VIEW_ID} task="estimate" payload={payload} />;

export const MeasureApproximateResult = withConfig(MeasureApproximateResultViewSchema, Core);

let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        root ??= createRoot(container);
        root.render(<MeasureApproximateResult payload={payload} />);
    };
}
