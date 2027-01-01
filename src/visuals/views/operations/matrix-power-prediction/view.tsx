import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isFiniteStateTransitionProblem} from '../../../../types/problem-guards/finite-state-transition.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {MatrixPowerPredictionTask} from '../finite-state-transition-tasks.tsx';
import {MatrixPowerPredictionViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const id = 'matrix-power-prediction';
export function MatrixPowerPredictionCore({payload}: {payload: ViewRenderPayload<typeof id>}) {
    const {data} = payload.problem;
    if (!isFiniteStateTransitionProblem(data) || data.kind !== id) throw new ViewValidationError(id, 'Expected valid matrix power prediction data.');
    return <MatrixPowerPredictionTask data={data} solved={payload.isSolutionView} />;
}
export const MatrixPowerPrediction = withConfig(MatrixPowerPredictionViewSchema, MatrixPowerPredictionCore);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<typeof id>) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<MatrixPowerPrediction payload={payload} />);
};
