import type {EverydayChanceCaseProblem} from '../../../types/everyday-chance-case.ts';
import {ExerciseCard, WorkedAnswer} from '../quantitative-display.tsx';

export function EverydayEventTask({data, solved}: {data: EverydayChanceCaseProblem; solved: boolean}) {
    const {context, event, outcomes, trial} = data;
    const involved = outcomes.filter(outcome => event.outcomeIds.includes(outcome.id));
    return <ExerciseCard title="Describe the event">
        <p>{context}</p>
        <div className="flex flex-wrap gap-2 rounded-lg bg-slate-50 p-3" aria-label="Labels in the situation">
            {outcomes.map(outcome => <span className="rounded border border-slate-300 bg-white px-3 py-1" key={outcome.id}>{outcome.label}</span>)}
        </div>
        <p>The event is <strong>{event.name}</strong>. Describe one repeatable trial, list all its possible outcomes,
            and say which outcomes make the event occur.</p>
        {solved && <WorkedAnswer>
            <p data-role="case-trial"><strong>One trial</strong> means {trial}. Repeating the same procedure creates another trial.</p>
            <p data-role="case-outcomes"><strong>Sample space</strong> {outcomes.map(({label}) => label).join(', ')}.</p>
            <p data-role="case-event-outcomes"><strong>Outcomes in the event</strong> {involved.map(({label}) => label).join(', ')}.</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}

export function ReportedRiskTask({data, solved}: {data: EverydayChanceCaseProblem; solved: boolean}) {
    const {report, event} = data;
    return <ExerciseCard title="Explain the reported chance">
        <article className="space-y-2 rounded-lg border border-slate-200 bg-slate-50 p-4" aria-label="Example media bulletin">
            <p className="text-sm font-semibold text-slate-700">Example {report.source.toLowerCase()}</p>
            <p className="text-xl font-semibold">{report.percent}% chance of {event.name}</p>
            <dl className="grid grid-cols-[auto_1fr] gap-x-4 text-base">
                <dt className="font-semibold">Applies to</dt><dd>{report.subject}</dd>
                <dt className="font-semibold">When</dt><dd>{report.interval}</dd>
            </dl>
        </article>
        <p>What event does this chance refer to, and for whom or where? Include the time or occasion.
            Restate the likelihood in your own words.</p>
        {solved && <WorkedAnswer>
            <p data-role="explained-risk">For <strong>{report.subject}</strong> during <strong>{report.interval}</strong>, the bulletin
                assigns a <strong>{report.percent}% chance</strong> to the event of {event.name}.</p>
            <p>Other outcomes remain possible. The statement describes the chance of this event in the named situation.</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}
