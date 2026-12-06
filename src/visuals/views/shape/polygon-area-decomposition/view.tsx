import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isCompositePolygonMeasuresProblem} from '../../../../types/problem-guards/composite-polygon-measures.ts';
import {isPolygonAreaDissectionProblem} from '../../../../types/problem-guards/polygon-area.ts';
import {isTrapezoidAreaDecompositionProblem} from '../../../../types/problem-guards/trapezoid-area-decomposition.ts';
import {validateProblemData, ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {CompositePolygonAreaView} from '../composite-polygon-area-view.tsx';
import {PolygonAreaBody} from '../polygon-area-view.tsx';
import {TrapezoidAreaDecompositionView} from '../trapezoid-area-decomposition-view.tsx';
import {PolygonAreaDecompositionViewSchema, type PolygonAreaDecompositionViewConfig} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'polygon-area-decomposition';
export const PolygonAreaDecompositionCore = ({payload}: {config: PolygonAreaDecompositionViewConfig; payload: ViewRenderPayload<typeof VIEW_ID>}) => {
    const data = payload.problem.data;
    if (data?.kind === 'composite-polygon-measures') {
        if (!isCompositePolygonMeasuresProblem(data)) throw new ViewValidationError(VIEW_ID, 'The composite outline, dimensions or exact areas are inconsistent.');
        return <CompositePolygonAreaView data={data} story={false} isSolutionView={payload.isSolutionView} />;
    }
    if (data?.kind === 'trapezoid-area-decomposition') {
        if (!isTrapezoidAreaDecompositionProblem(data)) throw new ViewValidationError(VIEW_ID, 'The parallel cut, trapezoid measures or exact areas are inconsistent.');
        return <TrapezoidAreaDecompositionView data={data} isSolutionView={payload.isSolutionView} />;
    }
    validateProblemData(VIEW_ID, data, ['kind', 'points', 'units', 'measures', 'source', 'assembly', 'context']);
    if (!isPolygonAreaDissectionProblem(data)) throw new ViewValidationError(VIEW_ID, 'The exact polygon, partition, measurements or rigid assembly is inconsistent.');
    return <PolygonAreaBody data={data} task="decomposition" story={false} isSolutionView={payload.isSolutionView} seed={payload.seed} />;
};
export const PolygonAreaDecomposition = withConfig(PolygonAreaDecompositionViewSchema, PolygonAreaDecompositionCore);
let root: ReturnType<typeof createRoot> | null = null;
window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
    const container = document.getElementById('view');
    if (!container) return;
    if (!root) root = createRoot(container);
    root.render(<PolygonAreaDecomposition payload={payload} />);
};
