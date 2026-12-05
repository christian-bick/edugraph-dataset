import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isCircleMeasureRelationProblem} from '../../../../types/problem-guards/circle-measure-relation.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {CircleRecallBody} from '../circle-measure-presentation.tsx';
import {CircleFormulaRecallViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'circle-formula-recall';

export function CircleFormulaRecallCore({payload}: {payload: ViewRenderPayload<typeof VIEW_ID>}) {
    const data = payload.problem.data;
    if (!isCircleMeasureRelationProblem(data) || data.profile === 'area-circumference') {
        throw new ViewValidationError(VIEW_ID, 'Expected one exact circle measure.');
    }
    return <CircleRecallBody data={{...data, profile: data.profile}} isSolutionView={payload.isSolutionView} />;
}
export const CircleFormulaRecall = withConfig(CircleFormulaRecallViewSchema, CircleFormulaRecallCore);
let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        if (!root) root = createRoot(container);
        root.render(<CircleFormulaRecall payload={payload} />);
    };
}
