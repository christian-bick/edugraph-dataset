import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isAreaDecompositionProblem} from '../../../../types/problem-guards/area-decomposition.ts';
import {isCompositePolygonMeasuresProblem} from '../../../../types/problem-guards/composite-polygon-measures.ts';
import {isPolygonAreaDissectionProblem} from '../../../../types/problem-guards/polygon-area.ts';
import {validateProblemData, ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {CompositePolygonAreaView} from '../composite-polygon-area-view.tsx';
import {PolygonAreaBody} from '../polygon-area-view.tsx';
import {RectanglePieceAreaStory} from '../rectangle-piece-area-story.tsx';
import {PolygonAreaDecompositionStoryViewSchema, type PolygonAreaDecompositionStoryViewConfig} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'polygon-area-decomposition-story';
export const PolygonAreaDecompositionStoryCore = ({payload}: {config: PolygonAreaDecompositionStoryViewConfig; payload: ViewRenderPayload<typeof VIEW_ID>}) => {
    const data = payload.problem.data;
    if (data?.kind === 'rectilinear' || data?.kind === 'distributive') {
        if (!isAreaDecompositionProblem(data)) throw new ViewValidationError(VIEW_ID, 'The rectangular pieces or exact areas are inconsistent.');
        return <RectanglePieceAreaStory data={data} solution={payload.isSolutionView} />;
    }
    if (data?.kind === 'composite-polygon-measures') {
        if (!isCompositePolygonMeasuresProblem(data)) throw new ViewValidationError(VIEW_ID, 'The composite outline, dimensions or exact areas are inconsistent.');
        return <CompositePolygonAreaView data={data} story isSolutionView={payload.isSolutionView} />;
    }
    validateProblemData(VIEW_ID, data, ['kind', 'points', 'units', 'measures', 'source', 'assembly', 'context']);
    if (!isPolygonAreaDissectionProblem(data)) throw new ViewValidationError(VIEW_ID, 'The exact polygon, partition, measurements or rigid assembly is inconsistent.');
    return <PolygonAreaBody data={data} task="decomposition" story={true} isSolutionView={payload.isSolutionView} seed={payload.seed} />;
};
export const PolygonAreaDecompositionStory = withConfig(PolygonAreaDecompositionStoryViewSchema, PolygonAreaDecompositionStoryCore);
let root: ReturnType<typeof createRoot> | null = null;
window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
    const container = document.getElementById('view');
    if (!container) return;
    if (!root) root = createRoot(container);
    root.render(<PolygonAreaDecompositionStory payload={payload} />);
};
