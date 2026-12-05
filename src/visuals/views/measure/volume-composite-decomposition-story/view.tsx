import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isJoinedPrismMeasuresProblem} from '../../../../types/problem-guards/joined-prism-measures.ts';
import {validateProblemData, ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {CompositeVolumeDecompositionBody} from '../joined-prism-measures-view.tsx';
import {isValidCompositePrism} from '../volume-composite-prism-helpers.ts';
import {VolumeCompositeDecompositionStoryViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'volume-composite-decomposition-story';

export function VolumeCompositeDecompositionStoryCore({payload}: {payload: ViewRenderPayload<typeof VIEW_ID>}) {
    const data = payload.problem.data;
    validateProblemData(VIEW_ID, data, ['kind']);
    const valid = data.kind === 'composite-prism-volume' ? isValidCompositePrism(data)
        : isJoinedPrismMeasuresProblem(data) && data.task === 'volume';
    if (!valid) throw new ViewValidationError(VIEW_ID, 'Expected a joined solid with two checked component volumes.');
    return <CompositeVolumeDecompositionBody data={data} isSolutionView={payload.isSolutionView} story={true} />;
}

export const VolumeCompositeDecompositionStoryView = withConfig(VolumeCompositeDecompositionStoryViewSchema, VolumeCompositeDecompositionStoryCore);

let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        if (!root) root = createRoot(container);
        root.render(<VolumeCompositeDecompositionStoryView payload={payload} />);
    };
}
