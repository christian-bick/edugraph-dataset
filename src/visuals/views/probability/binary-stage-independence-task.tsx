import {type BinaryStageDesign, orderedDrawCounts, type TwoEventProbabilityProblem} from '../../../types/two-event-probability-problems.ts';
import {ViewValidationError} from '../../helpers/validation.ts';
import {ExerciseCard, WorkedAnswer} from '../quantitative-display.tsx';

const countLabel = 'border border-slate-300 px-2 py-1.5';

function Pool({design, context}: {design: BinaryStageDesign; context: TwoEventProbabilityProblem['context']}) {
    const groups = [{count: design.blue, color: '#155e82', label: 'Blue'}, {count: design.orange, color: '#a44a19', label: 'Orange'}];
    return <svg viewBox="0 0 640 116" className="block h-auto w-full rounded-md border border-slate-200 bg-slate-50"
        role="img" aria-label={`One pool of ${design.blue} blue and ${design.orange} orange ${context}`}>
        {groups.map(({count, color, label}, group) => <g key={label} fill={color}>
            <text x={21 + 318 * group} y="28" fontSize="18" fontWeight="bold">{count} {label.toLowerCase()} {context}</text>
            {Array.from({length: count}, (_, i) => <g key={i}>
                <rect x={22 + 39 * i + 318 * group} y="44" width="29" height="48" rx={context === 'cards' ? 4 : 7}
                    opacity=".9" />
                <path d={`M${29 + 39 * i + 318 * group} 62h15m-15 9h15`}
                    stroke="white" opacity=".8" fill="none" strokeWidth="1.8" />
            </g>)}
        </g>)}
    </svg>;
}

function CaseProof({replacement, design}: {replacement: boolean; design: BinaryStageDesign}) {
    const {both, onlyA, onlyB, neither} = orderedDrawCounts(design, replacement);
    const total = both + onlyA + onlyB + neither;
    const a = both + onlyA, b = both + onlyB;
    const independent = both * total === a * b;
    return <section className="space-y-2" data-role="stage-product-proof">
        <h2 className="font-semibold">{replacement ? 'With replacement' : 'Without replacement'}</h2>
        <table className="w-full border-collapse text-center text-sm" aria-label="Ordered draw counts">
            <thead className="bg-white/60"><tr>
                <th scope="col" className={countLabel}>First draw / second draw</th><th scope="col" className={countLabel}>Blue</th>
                <th scope="col" className={countLabel}>Orange</th><th scope="col" className={countLabel}>Total</th>
            </tr></thead>
            <tbody><tr>
                <th scope="row" className={countLabel}>Blue</th><td className={countLabel}>{both}</td>
                <td className={countLabel}>{onlyA}</td><td className={countLabel}>{a}</td>
            </tr><tr>
                <th scope="row" className={countLabel}>Orange</th><td className={countLabel}>{onlyB}</td>
                <td className={countLabel}>{neither}</td><td className={countLabel}>{onlyB + neither}</td>
            </tr><tr>
                <th scope="row" className={countLabel}>Total</th><td className={countLabel}>{b}</td>
                <td className={countLabel}>{onlyA + neither}</td><td className={countLabel}>{total}</td>
            </tr></tbody>
        </table>
        <p>P(A) = {a}/{total}, P(B) = {b}/{total}, and P(A and B) = {both}/{total}.</p>
        <p>P(A) × P(B) = {a * b}/{total ** 2}. The joint probability is {both * total}/{total ** 2} with the same denominator.
            {' '}{independent ? 'The numerators agree, so the events are independent.' : 'The numerators differ, so the events are dependent.'}</p>
    </section>;
}

export function BinaryStageIndependenceTask({data, answer}: {data: TwoEventProbabilityProblem; answer: boolean}) {
    const design = data.stageDesign;
    if (!design || ![design.blue, design.orange].every(count => Number.isSafeInteger(count) && count >= 2 && count <= 6) ||
        (data.context !== 'cards' && data.context !== 'tickets')) {
        throw new ViewValidationError('event-independence-product-test', 'Expected a two-draw experiment using one pool with both colors.');
    }
    const exact = orderedDrawCounts(design, !data.reversed);
    if (data.both !== exact.both || data.onlyA !== exact.onlyA || data.onlyB !== exact.onlyB || data.neither !== exact.neither) {
        throw new ViewValidationError('event-independence-product-test', 'Ordered counts must agree with the first stated replacement rule.');
    }
    const ordering = data.reversed ? [false, true] : [true, false];
    return <ExerciseCard title="Test independence across two draws">
        <p>Draw twice from this pool of {data.context}, choosing uniformly among the available {data.context} on each draw.</p>
        <Pool design={design} context={data.context} />
        <ul className="list-disc space-y-1 pl-6">{ordering.map(replacement => <li key={String(replacement)}>
            {replacement ? 'With replacement: return the first draw and mix the pool.' : 'Without replacement: set the first draw aside.'}
        </li>)}</ul>
        <p>Event A is drawing blue first. Event B is drawing blue second. For each experiment, compare P(A) × P(B) with P(A and B)
            and decide whether the events are independent.</p>
        {answer && <WorkedAnswer>
            {ordering.map(replacement => <CaseProof key={String(replacement)} replacement={replacement} design={design} />)}
        </WorkedAnswer>}
    </ExerciseCard>;
}
