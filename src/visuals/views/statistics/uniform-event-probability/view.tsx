import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isChanceProcessProblem} from '../../../../types/problem-guards/chance-process.ts';
import {validateProblemData, ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {EqualSectorSpinner} from '../chance-model-view.tsx';
import {LikelihoodCard, probabilityText} from '../event-likelihood-view.tsx';
import {UniformEventProbabilityViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'uniform-event-probability';

export function UniformEventProbabilityCore({payload}: {payload: ViewRenderPayload<typeof VIEW_ID>}) {
    const data = payload.problem.data;
    validateProblemData(VIEW_ID, data, ['kind', 'profile', 'experiment', 'assignment', 'countLaw', 'rule']);
    if (!isChanceProcessProblem(data) || data.profile !== 'uniform-event-probability') {
        throw new ViewValidationError(VIEW_ID, 'Expected a uniform model and checked favorable and total outcome counts.');
    }
    const {assignment, countLaw, experiment} = data;
    const solved = payload.isSolutionView;
    const favorable = assignment.outcomeIndices.map(index => experiment.outcomes[index].label);
    const rawFraction = `${countLaw.favorableCount}/${countLaw.totalCount}`;
    const reduced = probabilityText(assignment.probability);
    return <LikelihoodCard title="Find an event’s probability" experiment={experiment} description="Spin this spinner once and record the number where it stops.">
        <p>The sections are equal. Each number has probability {probabilityText(experiment.outcomes[0].probability)}.</p>
        <EqualSectorSpinner experiment={experiment} highlighted={solved ? assignment.outcomeIndices : undefined} />
        <p><strong>Event</strong> {assignment.label}</p>
        {solved ? <div className="space-y-2 rounded-xl bg-emerald-50 p-4" data-role="favorable-outcome-count">
            <p>The favorable numbers are {favorable.join(', ')}.</p>
            <p>{countLaw.favorableCount} of {countLaw.totalCount} equally likely outcomes are favorable, so the probability is {rawFraction}
                {reduced === rawFraction ? '' : ` = ${reduced}`}.</p>
        </div> : <p>Which numbers give the event? Use the model to find the probability of the event.</p>}
    </LikelihoodCard>;
}

export const UniformEventProbability = withConfig(UniformEventProbabilityViewSchema, UniformEventProbabilityCore);

let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        if (!root) root = createRoot(container);
        root.render(<UniformEventProbability payload={payload} />);
    };
}
