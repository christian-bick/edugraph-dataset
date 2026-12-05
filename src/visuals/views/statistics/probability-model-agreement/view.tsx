import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isChanceProcessProblem} from '../../../../types/problem-guards/chance-process.ts';
import {validateProblemData, ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {EventFrequencyComparison, OutcomeFrequencyTable} from '../chance-model-view.tsx';
import {LikelihoodCard} from '../event-likelihood-view.tsx';
import {ProbabilityModelAgreementViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'probability-model-agreement';

export function ProbabilityModelAgreementCore({payload}: {payload: ViewRenderPayload<typeof VIEW_ID>}) {
    const data = payload.problem.data;
    validateProblemData(VIEW_ID, data, ['kind', 'profile', 'experiment', 'assignment', 'validation', 'validationCondition']);
    if (!isChanceProcessProblem(data) || data.profile !== 'model-and-frequencies') {
        throw new ViewValidationError(VIEW_ID, 'Expected an assigned model and an independent trial record.');
    }
    const {experiment, assignment, validation} = data;
    const count = validation.outcomeIndices.length;
    const solved = payload.isSolutionView;
    return <LikelihoodCard title="Check a probability model" experiment={experiment}>
        <p>A probability model assigns the chances below. A separate set of {count} spins produced the observed counts.</p>
        <OutcomeFrequencyTable experiment={experiment} log={validation} showAssigned showObservedFrequencies={solved} />
        <p><strong>Event to compare</strong> {assignment.label}</p>
        {solved ? <div className="space-y-2 rounded-xl bg-emerald-50 p-4" data-role="model-agreement-explanation">
            <EventFrequencyComparison assigned={assignment.probability} log={validation} />
            {data.validationCondition === 'same-spinner'
                ? <p>The observed fraction is close to the model’s probability, which supports the model for this event.
                    In a run of {count} spins, counts can vary by chance.</p>
                : <p>The event occurred much more often than the model predicts. This run gives reason to question the fit.
                    Another run can help tell whether that difference persists.</p>}
        </div> : <p>Does the model agree reasonably well with these observations for the named event? Compare its assigned probability
            with the observed fraction and consider the size of the run.</p>}
    </LikelihoodCard>;
}

export const ProbabilityModelAgreement = withConfig(ProbabilityModelAgreementViewSchema, ProbabilityModelAgreementCore);

let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        if (!root) root = createRoot(container);
        root.render(<ProbabilityModelAgreement payload={payload} />);
    };
}
