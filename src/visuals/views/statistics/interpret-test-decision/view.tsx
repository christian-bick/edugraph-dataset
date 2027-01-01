import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isHypothesisTestReport} from '../../../../types/problem-guards/hypothesis-test-report.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {InterpretTestDecisionTask} from '../hypothesis-test-tasks.tsx';
import {InterpretTestDecisionViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const id = 'interpret-test-decision';
export function InterpretTestDecisionCore({payload}: {payload: ViewRenderPayload<typeof id>}) {
    const {data} = payload.problem;
    if (!isHypothesisTestReport(data)) throw new ViewValidationError(id, 'The statistical settings and exact mathematical evidence must agree.');
    return <InterpretTestDecisionTask data={data} solved={payload.isSolutionView} />;
}
export const InterpretTestDecision = withConfig(InterpretTestDecisionViewSchema, InterpretTestDecisionCore);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<typeof id>) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<InterpretTestDecision payload={payload} />);
};
