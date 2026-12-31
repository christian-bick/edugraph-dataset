import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isChanceVocabularyProblem} from '../../../../types/problem-guards/chance-process.ts';
import type {ChanceEventAssignment, ChanceSpinner} from '../../../../types/problems.ts';
import {validateProblemData, ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {EqualSectorSpinner} from '../chance-model-view.tsx';
import {type EventChanceVocabularyViewConfig, EventChanceVocabularyViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'event-chance-vocabulary';
const disjunction = new Intl.ListFormat('en-US', {type: 'disjunction'});
const conjunction = new Intl.ListFormat('en-US', {type: 'conjunction'});

function eventWords(event: ChanceEventAssignment, spinner: ChanceSpinner) {
    const matching = event.outcomeIndices.map(index => spinner.outcomes[index]!.label.toLowerCase());
    if (matching.length === 0) {
        return {condition: event.label, chance: 'Impossible', evidence: 'No color on the spinner matches.'};
    }
    const condition = `Land on ${disjunction.format(matching)}`;
    if (matching.length === spinner.outcomes.length) {
        return {condition, chance: 'Certain', evidence: 'Every color on the spinner matches.'};
    }
    return {condition, chance: 'Possible but not certain', evidence: `Only ${conjunction.format(matching)} match.`};
}

export function EventChanceVocabularyCore({payload}: {
    config: EventChanceVocabularyViewConfig;
    payload: ViewRenderPayload<typeof VIEW_ID>;
}) {
    const {problem: {data}, isSolutionView, seed} = payload;
    validateProblemData(VIEW_ID, data, ['kind', 'profile', 'experiment', 'assignment', 'likelihood', 'vocabularyEvents']);
    if (!isChanceVocabularyProblem(data) || !Number.isSafeInteger(seed)) {
        throw new ViewValidationError(VIEW_ID, 'Expected one spinner and three matching event subsets with a valid render seed.');
    }

    const {experiment, vocabularyEvents} = data;
    const offset = Math.abs(seed % vocabularyEvents.length);
    const events = [...vocabularyEvents.slice(offset), ...vocabularyEvents.slice(0, offset)];
    return (
        <main className="w-[900px] max-w-full rounded-2xl bg-white p-6 font-sans text-slate-900">
            <p className="text-center text-lg font-semibold">Spin the spinner once and record the color where it stops.</p>
            {!isSolutionView && <p className="mt-1 text-center text-base">Describe the chance of each event in words.</p>}
            <div className="mt-4 grid grid-cols-[230px_minmax(0,1fr)] items-center gap-5">
                <EqualSectorSpinner experiment={experiment} />
                <table className="w-full table-fixed border-separate border-spacing-0 text-left">
                    <thead className="bg-slate-100 text-sm font-bold text-slate-700">
                        <tr>
                            <th className="rounded-tl-lg px-4 py-2" scope="col">Event</th>
                            <th className="rounded-tr-lg px-4 py-2" scope="col">Chance in words</th>
                        </tr>
                    </thead>
                    <tbody>
                        {events.map(event => {
                            const {condition, chance, evidence} = eventWords(event, experiment);
                            return (
                                <tr key={event.id} data-role="chance-vocabulary-event">
                                    <th className="border-b border-slate-200 px-4 py-3 text-base font-semibold" scope="row">{condition}</th>
                                    <td className="border-b border-slate-200 px-4 py-3 align-middle">
                                        {isSolutionView ? (
                                            <div className="rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-2 text-emerald-950" data-role="event-chance-answer">
                                                <div className="text-base font-bold">{chance}</div>
                                                <div className="mt-1 text-sm">{evidence}</div>
                                            </div>
                                        ) : (
                                            <span className="block h-8 w-full max-w-36 rounded-md border border-dashed border-slate-400 bg-white" aria-label="Write the chance in words" />
                                        )}
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </main>
    );
}

export const EventChanceVocabulary = withConfig(EventChanceVocabularyViewSchema, EventChanceVocabularyCore);

let root: ReturnType<typeof createRoot> | null = null;

if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (container) {
            if (!root) root = createRoot(container);
            root.render(<EventChanceVocabulary payload={payload} />);
        }
    };
}
