import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isChanceProcessProblem} from '../../../../types/problem-guards/chance-process.ts';
import {validateProblemData, ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {OutcomeFrequencyTable} from '../chance-model-view.tsx';
import {LikelihoodCard, probabilityText} from '../event-likelihood-view.tsx';
import {EmpiricalModelConstructionViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'empirical-model-construction';

export function EmpiricalModelConstructionCore({payload}: {payload: ViewRenderPayload<typeof VIEW_ID>}) {
    const data = payload.problem.data;
    validateProblemData(VIEW_ID, data, ['kind', 'profile', 'experiment', 'calibration', 'estimatedOutcomeProbabilities', 'assignment']);
    if (!isChanceProcessProblem(data) || data.profile !== 'model-and-frequencies') {
        throw new ViewValidationError(VIEW_ID, 'Expected complete observed counts and the empirical probability model supported by them.');
    }
    const {experiment, assignment, calibration} = data;
    const final = calibration.batches[calibration.batches.length - 1];
    const solved = payload.isSolutionView;
    const eventMass = probabilityText(final.estimate);
    const eventFraction = `${final.hits}/${final.end}`;
    return <LikelihoodCard title="Build a model from observed spins" experiment={experiment}>
        <p>A student spun this spinner {final.end} times. The table shows the number of times it landed on each color.</p>
        <OutcomeFrequencyTable experiment={experiment} log={calibration} empiricalMasses={solved ? data.estimatedOutcomeProbabilities : undefined} />
        <p><strong>Event</strong> {assignment.label}</p>
        {solved ? <div className="space-y-2 rounded-xl bg-emerald-50 p-4" data-role="empirical-model-work">
            <p>Divide each count by {final.end} to estimate the chance for that color.
                All the counts add up to {final.end}, so the probabilities add up to {final.end}/{final.end} = 1.</p>
            <p>The event occurred {final.hits} times. The model estimates its probability at {eventFraction}{eventMass === eventFraction ? '' : ` = ${eventMass}`}.</p>
        </div> : <p>Use the observed counts to assign a probability to each color. Then use your model to estimate the probability of the event.</p>}
    </LikelihoodCard>;
}

export const EmpiricalModelConstruction = withConfig(EmpiricalModelConstructionViewSchema, EmpiricalModelConstructionCore);

let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        if (!root) root = createRoot(container);
        root.render(<EmpiricalModelConstruction payload={payload} />);
    };
}
