import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isChanceProcessProblem} from '../../../../types/problem-guards/chance-process.ts';
import {validateProblemData, ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {EventProbabilities, LikelihoodCard, probabilityText} from '../event-likelihood-view.tsx';
import {ProbabilityFrequencyPredictionViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'probability-frequency-prediction';

export function ProbabilityFrequencyPredictionCore({payload}: {payload: ViewRenderPayload<typeof VIEW_ID>}) {
    const data = payload.problem.data;
    validateProblemData(VIEW_ID, data, ['kind', 'profile', 'experiment', 'assignment', 'prediction']);
    if (!isChanceProcessProblem(data) || data.profile !== 'model-and-frequencies') {
        throw new ViewValidationError(VIEW_ID, 'Expected an assigned probability and an exact future trial-count prediction.');
    }
    const {experiment, assignment, prediction} = data;
    const {trialCount, expectedHits} = prediction;
    const chance = probabilityText(assignment.probability);
    const expectedCount = Math.round(expectedHits.numerator / expectedHits.denominator);
    return <LikelihoodCard title="Predict a future frequency" experiment={experiment}>
        <EventProbabilities assignments={[assignment]} />
        <p data-role="future-trial-count">Repeat this experiment {trialCount} times with the same spinner.</p>
        {payload.isSolutionView ? <section className="space-y-2 rounded-xl border border-emerald-300 bg-emerald-50 p-4 text-emerald-900"
            data-role="frequency-prediction">
            <p>In the long run, expect the event in about <strong>{chance}</strong> of the spins.</p>
            <p data-role="expected-hit-calculation">{trialCount} × {chance} = {probabilityText(expectedHits)}
                {expectedHits.denominator === 1 ? '' : ` ≈ ${expectedCount}`}</p>
            <p>Expect about {expectedCount} hits. The spins are random, so the actual count can be higher or lower.</p>
        </section> : <p>What fraction of the spins would you expect to give the event? About how many hits is that?
            Explain whether that count is guaranteed.</p>}
    </LikelihoodCard>;
}

export const ProbabilityFrequencyPrediction = withConfig(ProbabilityFrequencyPredictionViewSchema, ProbabilityFrequencyPredictionCore);

let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        if (!root) root = createRoot(container);
        root.render(<ProbabilityFrequencyPrediction payload={payload} />);
    };
}
