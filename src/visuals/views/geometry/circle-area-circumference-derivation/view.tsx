import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isCircleMeasureRelationProblem} from '../../../../types/problem-guards/circle-measure-relation.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {CircleMeasureDerivationBody} from '../circle-sector-derivation.tsx';
import {CircleAreaCircumferenceDerivationViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'circle-area-circumference-derivation';

export function CircleAreaCircumferenceDerivationCore({payload}: {payload: ViewRenderPayload<typeof VIEW_ID>}) {
    const data = payload.problem.data;
    if (!isCircleMeasureRelationProblem(data) || data.profile !== 'area-circumference') {
        throw new ViewValidationError(VIEW_ID, 'Expected the exact area and circumference of a common circle.');
    }
    return <CircleMeasureDerivationBody data={data} isSolutionView={payload.isSolutionView} />;
}
export const CircleAreaCircumferenceDerivation = withConfig(CircleAreaCircumferenceDerivationViewSchema, CircleAreaCircumferenceDerivationCore);
let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        if (!root) root = createRoot(container);
        root.render(<CircleAreaCircumferenceDerivation payload={payload} />);
    };
}
