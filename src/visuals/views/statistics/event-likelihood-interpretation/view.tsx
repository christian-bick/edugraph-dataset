import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isChanceProcessProblem} from '../../../../types/problem-guards/chance-process.ts';
import type {ChanceProcessProblem} from '../../../../types/problems.ts';
import {validateProblemData, ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {EventProbabilities, LikelihoodCard, ProbabilityScale} from '../event-likelihood-view.tsx';
import {EventLikelihoodInterpretationViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'event-likelihood-interpretation';
type Interpretation = Extract<ChanceProcessProblem, {profile: 'interpret-likelihood'}>;
const meanings: Record<Exclude<Interpretation['likelihood'], 'near-half'>, string> = {
    impossible: 'The probability is 0. The event cannot occur in this experiment.',
    'near-zero': 'The probability is close to 0 and is greater than 0. The event is unlikely, but it can occur.',
    'near-one': 'The probability is close to 1 and is less than 1. The event is likely, but it can still fail to occur.',
    certain: 'The probability is 1. The event is certain in this experiment.'
};

function meaning({likelihood, assignment}: Interpretation): string {
    if (likelihood !== 'near-half') return meanings[likelihood];
    const {numerator, denominator} = assignment.probability;
    return 2n * BigInt(numerator) === BigInt(denominator)
        ? 'The probability is one half. The event occurring and the event not occurring are equally likely.'
        : 'The probability is close to one half. Occurrence and nonoccurrence are about equally likely.';
}

export function EventLikelihoodInterpretationCore({payload}: {payload: ViewRenderPayload<typeof VIEW_ID>}) {
    const data = payload.problem.data;
    validateProblemData(VIEW_ID, data, ['kind', 'profile', 'experiment', 'assignment', 'likelihood']);
    if (!isChanceProcessProblem(data) || data.profile !== 'interpret-likelihood') {
        throw new ViewValidationError(VIEW_ID, 'Expected one event with an exact assigned probability and likelihood evidence.');
    }
    return <LikelihoodCard title="Interpret an event’s probability" experiment={data.experiment}>
        <EventProbabilities assignments={[data.assignment]} />
        {payload.isSolutionView ? <section className="space-y-2 rounded-xl border border-emerald-300 bg-emerald-50 p-4 text-emerald-900" data-role="event-likelihood-meaning">
            <ProbabilityScale probability={data.assignment.probability} />
            <p>{meaning(data)}</p>
        </section> : <p>How likely is the event? Explain what its assigned probability tells you.</p>}
    </LikelihoodCard>;
}

export const EventLikelihoodInterpretation = withConfig(EventLikelihoodInterpretationViewSchema, EventLikelihoodInterpretationCore);

let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        if (!root) root = createRoot(container);
        root.render(<EventLikelihoodInterpretation payload={payload} />);
    };
}
