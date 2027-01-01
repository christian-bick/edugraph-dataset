import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isFiniteStateTransitionProblem} from '../../../../types/problem-guards/finite-state-transition.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {InvariantDistributionInterpretationTask} from '../finite-state-transition-tasks.tsx';
import {InvariantDistributionInterpretationViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const id = 'invariant-distribution-interpretation';
export function InvariantDistributionInterpretationCore({payload}: {payload: ViewRenderPayload<typeof id>}) {
    const {data} = payload.problem;
    if (!isFiniteStateTransitionProblem(data) || data.kind !== id) throw new ViewValidationError(id, 'Expected valid invariant distribution interpretation data.');
    return <InvariantDistributionInterpretationTask data={data} solved={payload.isSolutionView} />;
}
export const InvariantDistributionInterpretation = withConfig(InvariantDistributionInterpretationViewSchema, InvariantDistributionInterpretationCore);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<typeof id>) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<InvariantDistributionInterpretation payload={payload} />);
};
