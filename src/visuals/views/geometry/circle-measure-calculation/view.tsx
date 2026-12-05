import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isCircleMeasureRelationProblem} from '../../../../types/problem-guards/circle-measure-relation.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {CircleCalculationBody} from '../circle-measure-presentation.tsx';
import {CircleMeasureCalculationViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'circle-measure-calculation';

export function CircleMeasureCalculationCore({payload}: {payload: ViewRenderPayload<typeof VIEW_ID>}) {
    const data = payload.problem.data;
    if (!isCircleMeasureRelationProblem(data) || data.profile === 'area-circumference') {
        throw new ViewValidationError(VIEW_ID, 'Expected one exact circle measure.');
    }
    return <CircleCalculationBody data={{...data, profile: data.profile}} isSolutionView={payload.isSolutionView} />;
}
export const CircleMeasureCalculation = withConfig(CircleMeasureCalculationViewSchema, CircleMeasureCalculationCore);
let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        if (!root) root = createRoot(container);
        root.render(<CircleMeasureCalculation payload={payload} />);
    };
}
