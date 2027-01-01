import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isEverydayChanceCaseProblem} from '../../../../types/problem-guards/everyday-chance-case.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {ReportedRiskTask} from '../everyday-chance-tasks.tsx';
import {ReportedRiskDescriptionViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const id = 'reported-risk-description';
export function ReportedRiskDescriptionCore({payload}: {payload: ViewRenderPayload<typeof id>}) {
    const {data} = payload.problem;
    if (!isEverydayChanceCaseProblem(data)) throw new ViewValidationError(id, 'Expected one complete everyday chance case.');
    return <ReportedRiskTask data={data} solved={payload.isSolutionView} />;
}
export const ReportedRiskDescription = withConfig(ReportedRiskDescriptionViewSchema, ReportedRiskDescriptionCore);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<typeof id>) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<ReportedRiskDescription payload={payload} />);
};
