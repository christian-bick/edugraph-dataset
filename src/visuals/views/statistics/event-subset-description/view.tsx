import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {EventSubsetDescriptionViewSchema} from './spec.ts';
import '../../../../tailwind.css';

type Payload = ViewRenderPayload<'event-subset-description'>;
const View = withConfig(EventSubsetDescriptionViewSchema, ({payload}: {payload: Payload}) => {
    const data = payload.problem.data;
    if (!('operation' in data)) throw new ViewValidationError('event-subset-description', 'Expected a highlighted spinner subset.');
    const {operation, universe, threshold, excluded, highlight} = data;
    const eventB = `at least ${threshold}`;
    const rule = {
        attributes: excluded === 'A' ? 'The number is even.' : `The number is ${eventB}.`,
        union: `A ∪ B. The number is even or it is ${eventB}, including numbers with both properties.`,
        intersection: `A ∩ B. The number is even and is ${eventB}.`,
        complement: excluded === 'A' ? 'The complement of A. The number is odd.' : `The complement of B. The number is less than ${threshold}.`
    };
    return <ExerciseCard title="Describe the event">
        <p>A spinner has the outcomes below. The blue numbers form an event.</p>
        <div className="flex flex-wrap gap-2" aria-label="Possible spinner outcomes">
            {universe.map(value => <span key={value} className={`min-w-8 rounded border px-2 py-1 text-center ${highlight.includes(value)
                ? 'border-blue-700 bg-blue-100 font-bold text-blue-900' : 'border-slate-400 bg-white text-slate-700'}`}>{value}</span>)}
        </div>
        {operation === 'attributes' ? <p>Write one rule that selects exactly the highlighted outcomes.</p>
            : <p>A is the event “the number is even.” B is the event “the number is {eventB}.”
                Describe the highlighted event using A, B and set operations. Explain the membership rule in words.</p>}
        {payload.isSolutionView && <WorkedAnswer>
            <p>{rule[operation]}</p>
            <p>In this universe the rule selects {highlight.join(', ')}.</p>
        </WorkedAnswer>}
    </ExerciseCard>;
});
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: Payload) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload} />);
};
