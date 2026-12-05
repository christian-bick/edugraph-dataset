import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isChanceProcessProblem} from '../../../../types/problem-guards/chance-process.ts';
import {validateProblemData, ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {EventProbabilities, LikelihoodCard, probabilityText} from '../event-likelihood-view.tsx';
import {EventLikelihoodOrderViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'event-likelihood-order';

export function EventLikelihoodOrderCore({payload}: {payload: ViewRenderPayload<typeof VIEW_ID>}) {
    const data = payload.problem.data;
    validateProblemData(VIEW_ID, data, ['kind', 'profile', 'experiment', 'assignments', 'ascending']);
    if (!isChanceProcessProblem(data) || data.profile !== 'order-likelihood') {
        throw new ViewValidationError(VIEW_ID, 'Expected named events and a checked ordering of their exact assigned probabilities.');
    }
    const events = new Map(data.assignments.map(event => [event.id, event]));

    return <LikelihoodCard title="Compare how likely the events are" experiment={data.experiment}>
        <EventProbabilities assignments={data.assignments} />
        {payload.isSolutionView ? <section className="space-y-3 rounded-xl border border-emerald-300 bg-emerald-50 p-4 text-emerald-900" data-role="event-likelihood-order">
            <h2 className="font-semibold">Least likely to most likely</h2>
            <ol className="list-decimal space-y-1 pl-6">
                {data.ascending.map(group => <li key={group[0]} data-role="equal-likelihood-group">
                    <span className="font-mono font-semibold">{probabilityText(events.get(group[0])!.probability)}</span>
                    {' · '}{group.map(id => events.get(id)!.label).join(', ')}{group.length > 1 && ' (tied)'}
                </li>)}
            </ol>
            <p>A larger probability means an event is more likely. Equal probabilities give events the same likelihood.</p>
        </section> : <p>Order the events from least to most likely. Keep ties and explain how you decided.</p>}
    </LikelihoodCard>;
}

export const EventLikelihoodOrder = withConfig(EventLikelihoodOrderViewSchema, EventLikelihoodOrderCore);

let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        if (!root) root = createRoot(container);
        root.render(<EventLikelihoodOrder payload={payload} />);
    };
}
