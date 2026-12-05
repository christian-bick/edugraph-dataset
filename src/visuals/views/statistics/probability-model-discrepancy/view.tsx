import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isChanceProcessProblem} from '../../../../types/problem-guards/chance-process.ts';
import {validateProblemData, ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {EventFrequencyComparison, OutcomeFrequencyTable} from '../chance-model-view.tsx';
import {LikelihoodCard} from '../event-likelihood-view.tsx';
import {ProbabilityModelDiscrepancyViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'probability-model-discrepancy';

export function ProbabilityModelDiscrepancyCore({payload}: {payload: ViewRenderPayload<typeof VIEW_ID>}) {
    const data = payload.problem.data;
    validateProblemData(VIEW_ID, data, ['kind', 'profile', 'experiment', 'assignment', 'discrepancy']);
    if (!isChanceProcessProblem(data) || data.profile !== 'model-and-frequencies') {
        throw new ViewValidationError(VIEW_ID, 'Expected the original model and discrepant observations from a replacement spinner.');
    }
    const {experiment, assignment, discrepancy} = data;
    const count = discrepancy.validation.outcomeIndices.length;
    const solved = payload.isSolutionView;
    const color = experiment.outcomes[assignment.outcomeIndices[0]].label.toLowerCase();
    return <LikelihoodCard title="Explain a probability mismatch" experiment={experiment}>
        <p>The model describes the original spinner. For a separate run of {count} spins, a student used a replacement spinner with the same
            color labels. The student did not measure the replacement’s sections.</p>
        <OutcomeFrequencyTable experiment={experiment} log={discrepancy.validation} showAssigned showObservedFrequencies={solved} />
        <p><strong>Event to explain</strong> {assignment.label}</p>
        {solved ? <div className="space-y-2 rounded-xl bg-emerald-50 p-4" data-role="model-discrepancy-explanation">
            <EventFrequencyComparison assigned={assignment.probability} log={discrepancy.validation} />
            <p>A larger {color} section on the replacement spinner would make the event more likely and could explain the higher
                observed fraction. Comparing the section sizes or repeating the trials could test that explanation.</p>
        </div> : <p>Compare the model and observed frequencies for the event. Give one possible reason for the mismatch based on how the run was conducted.</p>}
    </LikelihoodCard>;
}

export const ProbabilityModelDiscrepancy = withConfig(ProbabilityModelDiscrepancyViewSchema, ProbabilityModelDiscrepancyCore);

let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        if (!root) root = createRoot(container);
        root.render(<ProbabilityModelDiscrepancy payload={payload} />);
    };
}
