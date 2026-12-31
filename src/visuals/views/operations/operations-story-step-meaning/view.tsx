import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {TwoStepStickerStory} from '../two-step-sticker-story.tsx';
import {type OperationsStoryStepMeaningViewConfig, OperationsStoryStepMeaningViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'operations-story-step-meaning';

interface CoreProps {
    config: OperationsStoryStepMeaningViewConfig;
    payload: ViewRenderPayload<typeof VIEW_ID>;
}

const Core = ({payload}: CoreProps) => (
    <TwoStepStickerStory data={payload.problem.data} task="interpret" isSolutionView={payload.isSolutionView} viewId={VIEW_ID} />
);

export const OperationsStoryStepMeaning = withConfig(OperationsStoryStepMeaningViewSchema, Core);

let root: ReturnType<typeof createRoot> | null = null;
window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
    const container = document.getElementById('view');
    if (!container) return;
    if (!root) root = createRoot(container);
    root.render(<OperationsStoryStepMeaning payload={payload} />);
};
