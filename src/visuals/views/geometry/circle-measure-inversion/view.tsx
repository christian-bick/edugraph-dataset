import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isCircleMeasureRelationProblem} from '../../../../types/problem-guards/circle-measure-relation.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {CircleInversionBody} from '../circle-measure-presentation.tsx';
import {CircleMeasureInversionViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'circle-measure-inversion';

export function CircleMeasureInversionCore({payload}: {payload: ViewRenderPayload<typeof VIEW_ID>}) {
    const data = payload.problem.data;
    if (!isCircleMeasureRelationProblem(data) || data.profile === 'area-circumference') {
        throw new ViewValidationError(VIEW_ID, 'Expected one exact circle measure.');
    }
    return <CircleInversionBody data={{...data, profile: data.profile}} isSolutionView={payload.isSolutionView} />;
}
export const CircleMeasureInversion = withConfig(CircleMeasureInversionViewSchema, CircleMeasureInversionCore);
let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        if (!root) root = createRoot(container);
        root.render(<CircleMeasureInversion payload={payload} />);
    };
}
