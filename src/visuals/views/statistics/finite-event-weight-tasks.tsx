import {useState} from 'react';
import type {FiniteEventRule, FiniteEventWeightsProblem} from '../../../types/finite-event-weights.ts';
import {ExerciseCard, WorkedAnswer} from '../quantitative-display.tsx';
import {evaluateEventWeightFormula, eventWeightFormula, worksheetRow} from './event-weight-formula.ts';

const cell = 'border border-slate-300 px-3 py-1.5 text-center';
const heading = 'bg-slate-100 font-semibold text-slate-700';
const probability = (count: number, total: number) => String(count / total);

function eventName(rule: FiniteEventRule): string {
    switch (rule.kind) {
        case 'even': return 'an even number';
        case 'odd': return 'an odd number';
        case 'below': return `a number less than ${rule.threshold}`;
        case 'above': return `a number greater than ${rule.threshold}`;
    }
}

function WeightWork({data}: {data: FiniteEventWeightsProblem}) {
    const {totalWeight, event} = data;
    const selected = data.outcomes.filter(outcome => event.outcomeNumbers.includes(outcome.number));
    return <div data-role="event-weight-work" className="space-y-1">
        <p>The event contains outcomes {event.outcomeNumbers.join(', ')}.</p>
        <p className="font-mono">P(E) = {selected.map(outcome => probability(outcome.weight, totalWeight)).join(' + ')}
            {' '}= <strong>{probability(event.totalWeight, totalWeight)}</strong></p>
        {data.distribution === 'uniform' && <p>Equivalently, {event.outcomeNumbers.length} of the {data.outcomes.length} equally likely outcomes are in the event.</p>}
    </div>;
}

export function WrittenWeightTask({data, solved}: {data: FiniteEventWeightsProblem; solved: boolean}) {
    return <ExerciseCard title="Find the event probability">
        <p>A device displays one number when it runs. The table gives each outcome’s probability.</p>
        <table className="mx-auto border-collapse font-mono text-base" aria-label="Probability of each outcome">
            <thead><tr className={heading}><th scope="col" className={cell}>Outcome</th><th scope="col" className={cell}>Probability</th></tr></thead>
            <tbody>{data.outcomes.map(outcome => <tr key={outcome.number} className={
                solved && data.event.outcomeNumbers.includes(outcome.number) ? 'bg-emerald-100' : undefined}>
                <th scope="row" className={cell}>{outcome.number}</th>
                <td className={cell}>{probability(outcome.weight, data.totalWeight)}</td>
            </tr>)}</tbody>
        </table>
        <p>Event E is displaying {eventName(data.event.rule)}. Select the outcomes in E and add their probabilities.</p>
        {solved && <WorkedAnswer><WeightWork data={data} /></WorkedAnswer>}
    </ExerciseCard>;
}

export function SpreadsheetWeightTask({data, solved}: {data: FiniteEventWeightsProblem; solved: boolean}) {
    const [formula, setFormula] = useState(() => solved ? eventWeightFormula(data) : '');
    const actual = evaluateEventWeightFormula(formula, data);
    return <ExerciseCard title="Calculate an event probability in a spreadsheet">
        <p>A device displays one number when it runs. {data.distribution === 'uniform' && 'All its outcomes are equally likely. '}
            Event E is displaying {eventName(data.event.rule)}.</p>
        <p>Use the relevant probability cells in column B to write a formula in C2. Report the event probability.</p>
        <section className="overflow-hidden rounded-lg border border-slate-300" data-role="event-probability-sheet">
            <div className="flex items-center gap-2 border-b border-slate-300 bg-slate-50 px-3 py-2 font-mono text-sm">
                <label htmlFor="event-weight-formula" className="rounded border border-slate-300 bg-white px-2 py-1">C2</label>
                <span aria-hidden="true">fx</span>
                <input id="event-weight-formula" className="min-w-0 flex-1 rounded border border-blue-500 bg-white px-2 py-1.5"
                    aria-label="Formula for C2" value={formula} maxLength={100} spellCheck={false}
                    placeholder="Enter a formula using cells in column B" onChange={event => setFormula(event.target.value)} />
            </div>
            <table className="w-full border-collapse font-mono text-base" aria-label="Spreadsheet outcomes and numeric probability cells">
                <thead>
                    <tr className={heading}><td className={cell}></td>{['A', 'B', 'C'].map(col => <th className={cell} scope="col" key={col}>{col}</th>)}</tr>
                    <tr className={heading}><th className={cell} scope="row">1</th><th className={cell}>Outcome</th>
                        <th className={cell}>Probability</th><th className={cell}>Event probability</th></tr>
                </thead>
                <tbody>{data.outcomes.map((outcome, index) => {
                    const chosen = solved && data.event.outcomeNumbers.includes(outcome.number);
                    const row = worksheetRow(outcome.number);
                    return <tr key={outcome.number} className={chosen ? 'bg-emerald-100' : undefined}>
                        <th className={`${cell} ${heading}`} scope="row">{row}</th>
                        <td className={cell}>{outcome.number}</td>
                        <td className={cell} data-cell={`B${row}`} data-role={chosen ? 'selected-probability-cell' : undefined}>
                            {probability(outcome.weight, data.totalWeight)}
                        </td>
                        {index === 0
                            ? <td className={`${cell} ${solved ? 'bg-emerald-100' : 'bg-blue-50'} font-semibold`} data-cell="C2"
                                data-role="event-formula-result" aria-live="polite">
                                {actual === undefined ? <span className="text-slate-500">{formula.trim() ? 'Check formula' : '—'}</span>
                                    : probability(actual, data.totalWeight)}
                            </td> : <td className={cell} />}
                    </tr>;
                })}</tbody>
            </table>
        </section>
        {solved && <WorkedAnswer><WeightWork data={data} /></WorkedAnswer>}
    </ExerciseCard>;
}
