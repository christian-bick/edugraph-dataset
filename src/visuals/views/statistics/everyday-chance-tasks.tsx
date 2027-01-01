import type {EverydayChanceCaseProblem} from '../../../types/everyday-chance-case.ts';
import {ExerciseCard, WorkedAnswer} from '../quantitative-display.tsx';

const wheelPaint = new Map([
    ['Blue', 'bg-blue-700 text-white'], ['Red', 'bg-red-700 text-white'],
    ['Green', 'bg-emerald-700 text-white'], ['Yellow', 'bg-yellow-300 text-slate-950']
]);
const tokenMarks = new Map([['Star', '★'], ['Circle', '●'], ['Square', '■'], ['Triangle', '▲']]);

function ChanceApparatus({data}: {data: EverydayChanceCaseProblem}) {
    const {apparatus, outcomes} = data;
    switch (apparatus) {
        case 'wheel': return <div className="relative w-fit pt-2" role="img" aria-label="Wheel with four labeled sectors" data-role="case-apparatus">
            <div className="grid size-48 grid-cols-2 grid-rows-2 overflow-hidden rounded-full border-2 border-slate-700">
                {outcomes.map(({id, label}) => <div key={id}
                    className={`grid place-items-center border border-white font-semibold ${wheelPaint.get(label) ?? 'bg-slate-100'}`}>{label}</div>)}
            </div>
            <span className="absolute left-[calc(50%-8px)] top-0 size-0 border-x-[8px] border-t-[18px] border-x-transparent border-t-slate-950" />
        </div>;
        case 'cards': return <div className="flex flex-wrap gap-2" aria-label="Faces of the library cards" data-role="case-apparatus">
            {outcomes.map(({id, label}) => <div key={id}
                className="grid h-24 w-20 place-items-center rounded-lg border-2 border-slate-400 bg-slate-50 text-sm font-semibold shadow-sm">
                <span className="grid h-16 w-16 place-items-center rounded border border-slate-300">{label}</span>
            </div>)}
        </div>;
        case 'device': {
            const values = outcomes.map(({label}) => Number(label));
            const first = Math.min(...values), last = Math.max(...values);
            return <div className="w-fit rounded-xl border-4 border-slate-700 bg-slate-800 px-5 py-3" data-role="case-apparatus">
                <p className="rounded border border-emerald-700 bg-emerald-100 p-2 text-sm text-emerald-950">
                    Whole-number output <strong className="block font-mono text-lg">{first}–{last}</strong>
                </p>
            </div>;
        }
        case 'tokens': return <div className="flex flex-wrap gap-2" aria-label="Raffle tokens" data-role="case-apparatus">
            {outcomes.map(({id, label}) => <div key={id} role="img" aria-label={label}
                className="grid size-16 place-items-center rounded-full border-2 border-amber-700 bg-amber-100 text-3xl text-amber-900">
                {tokenMarks.get(label) ?? label}
            </div>)}
        </div>;
        default: return <div className="flex flex-wrap gap-2 rounded-lg bg-slate-50 p-3" aria-label="Observation categories">
            {outcomes.map(({id, label}) => <span className="rounded border border-slate-300 bg-white px-3 py-1" key={id}>{label}</span>)}
        </div>;
    }
}

export function EverydayEventTask({data, solved}: {data: EverydayChanceCaseProblem; solved: boolean}) {
    const {context, event, outcomes, trial} = data;
    const involved = outcomes.filter(outcome => event.outcomeIds.includes(outcome.id));
    return <ExerciseCard title="Describe the event">
        <p>{context}</p>
        <ChanceApparatus data={data} />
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
