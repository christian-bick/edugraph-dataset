import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isFiniteEventWeightsProblem} from '../../../../types/problem-guards/finite-event-weights.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {WrittenWeightTask} from '../finite-event-weight-tasks.tsx';
import {SimpleEventSumViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const id = 'simple-event-sum';
export function SimpleEventSumCore({payload}: {payload: ViewRenderPayload<typeof id>}) {
    const {data} = payload.problem;
    if (!isFiniteEventWeightsProblem(data)) throw new ViewValidationError(id, 'Expected one complete finite event weights.');
    return <WrittenWeightTask data={data} solved={payload.isSolutionView} />;
}
export const SimpleEventSum = withConfig(SimpleEventSumViewSchema, SimpleEventSumCore);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<typeof id>) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<SimpleEventSum payload={payload} />);
};
