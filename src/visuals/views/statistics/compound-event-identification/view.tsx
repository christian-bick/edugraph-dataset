import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isCompoundChanceProblem} from '../../../../types/problem-guards/compound-chance.ts';
import {validateProblemData, ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {compoundEventDescription, compoundEventRule, CompoundExperiment, CompoundOutcomeGrid} from '../compound-outcome-grid.tsx';
import {CompoundEventIdentificationViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'compound-event-identification';

export function CompoundEventIdentificationCore({payload}: {payload: ViewRenderPayload<typeof VIEW_ID>}) {
    const {data} = payload.problem;
    validateProblemData(VIEW_ID, data, ['kind', 'profile', 'evidence']);
    if (!isCompoundChanceProblem(data) || data.profile !== 'identify') {
        throw new ViewValidationError(VIEW_ID, 'Expected a known sample space and its qualifying event outcomes.');
    }

    const {evidence} = data;
    return <main className="w-[740px] max-w-[96vw] rounded-xl border border-slate-200 bg-slate-50 p-6 text-lg text-slate-900">
        <h1 className="text-2xl font-semibold">Identify the event outcomes</h1>
        <p className="mt-4"><CompoundExperiment evidence={evidence} /></p>
        <p className="mt-2"><strong>Event:</strong> {compoundEventDescription(evidence)}</p>
        <p className="mt-2">Mark every outcome in the table that belongs to the event.</p>
        <CompoundOutcomeGrid evidence={evidence} reveal={payload.isSolutionView} />
        {payload.isSolutionView && <p className="mt-4 rounded-lg border border-emerald-500 bg-white p-4" data-role="compound-event-solution">
            {compoundEventRule(evidence)}
        </p>}
    </main>;
}

export const CompoundEventIdentification = withConfig(CompoundEventIdentificationViewSchema, CompoundEventIdentificationCore);

let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (container) {
            if (!root) root = createRoot(container);
            root.render(<CompoundEventIdentification payload={payload} />);
        }
    };
}
