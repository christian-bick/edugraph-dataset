import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isRepeatedChanceRunsProblem} from '../../../../types/problem-guards/repeated-chance-runs.ts';
import type {ChanceRun, ChanceRunBatch, RepeatedChanceRunsProblem} from '../../../../types/repeated-chance-runs.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {TrialCountInterpretationViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'trial-count-interpretation';
type Payload = ViewRenderPayload<typeof VIEW_ID>;
type Observed = Extract<RepeatedChanceRunsProblem, {source: 'observation'}>;
const percent = new Intl.NumberFormat('en', {style: 'percent', maximumFractionDigits: 1});
const decimal = new Intl.NumberFormat('en', {maximumFractionDigits: 1});
const styles = ['#155e75', '#9a4111'] as const;
const rate = (run: ChanceRun): number => run.hits / run.trials;

function BatchTable({runs, label}: {runs: ChanceRunBatch; label: string}) {
    return <table className="w-full border-collapse text-center text-sm" data-role="observed-batch-table">
        <caption className="pb-1 text-left font-semibold">{label} · {runs[0].trials} trials per run</caption>
        <thead className="bg-slate-100"><tr>{['Run', 'Hits', 'Estimated chance'].map(name =>
            <th key={name} scope="col" className="border border-slate-300 px-2 py-1.5">{name}</th>)}</tr></thead>
        <tbody>{runs.map((run, index) => <tr key={index}>
            <th scope="row" className="border border-slate-300 px-2 py-1.5">{index + 1}</th>
            <td className="border border-slate-300 px-2">{run.hits}</td>
            <td className="border border-slate-300 px-2">{run.hits}/{run.trials} ≈ {percent.format(rate(run))}</td>
        </tr>)}</tbody>
    </table>;
}

function describeBatch(runs: ChanceRunBatch) {
    const minimumHits = Math.min(...runs.map(run => run.hits));
    const maximumHits = Math.max(...runs.map(run => run.hits));
    const trials = runs[0].trials;
    return {minimumHits, maximumHits, trials, width: maximumHits - minimumHits};
}

function RatePlot({batches, reference, answer}: {
    batches: Observed['batches']; reference: number; answer: boolean;
}) {
    const x = (proportion: number) => 105 + proportion * 450;
    return <svg viewBox="0 0 581 160" className="block h-auto w-full rounded-md border border-slate-200 bg-white"
        role="img" aria-label="Run estimates for smaller and larger batches on the same percent scale" data-role="observed-rate-plot">
        {[0, .25, .5, .75, 1].map(tick => <g key={tick}>
            <path d={`M${x(tick)} 27V128`} stroke="#d4dfe8" />
            <text x={x(tick)} y="148" textAnchor="middle" fill="#334155" fontSize="12">{percent.format(tick)}</text>
        </g>)}
        <path d={`M${x(reference)} 25V128`} stroke="#593285" strokeWidth="1.8" strokeDasharray="4 3" />
        <text x={x(reference)} y="18" textAnchor="middle" fill="#593285" fontSize="12">Model chance</text>
        {batches.map((runs, batch) => {
            const y = 55 + 53 * batch;
            const spread = describeBatch(runs);
            return <g key={runs[0].trials} stroke={styles[batch]} fill={styles[batch]}>
                <text x="12" y={y + 4} fontSize="13" stroke="none">{batch === 0 ? 'Smaller' : 'Larger'}</text>
                <path d={`M${x(0)} ${y}H${x(1)}`} strokeWidth=".65" />
                {answer && <path d={`M${x(spread.minimumHits / spread.trials)} ${y}H${x(spread.maximumHits / spread.trials)}`}
                    strokeWidth="5" data-role="observed-spread-mark" />}
                {runs.map((run, runIndex) => <circle key={runIndex} cx={x(rate(run))} cy={y + (runIndex - (runs.length - 1) / 2) * 7}
                    r="3.7" stroke="white" strokeWidth="1" />)}
            </g>;
        })}
    </svg>;
}

function ReliabilityProof({data}: {data: Observed}) {
    const [smallRuns, largeRuns] = data.batches;
    const small = describeBatch(smallRuns), large = describeBatch(largeRuns);
    const difference = small.width * large.trials - large.width * small.trials;
    const comparison = difference > 0 ? 'The larger runs have a smaller observed spread.'
        : difference < 0 ? 'The larger runs have a greater observed spread in these data.' : 'The observed spreads are equal.';
    const model = data.model;
    const errorNumerator = (run: ChanceRun) => Math.abs(run.hits * model.equiprobableOutcomes - model.eventOutcomes * run.trials);
    const closestSmall = smallRuns.reduce((best, run) => errorNumerator(run) < errorNumerator(best) ? run : best);
    const furthestLarge = largeRuns.reduce((furthest, run) => errorNumerator(run) > errorNumerator(furthest) ? run : furthest);
    const movedAway = errorNumerator(furthestLarge) * closestSmall.trials > errorNumerator(closestSmall) * furthestLarge.trials;
    return <section className="space-y-2 rounded-lg border border-emerald-300 bg-emerald-50 p-3" data-role="observed-reliability-proof">
        <h2 className="text-xl font-semibold">{comparison}</h2>
        <p>Smaller runs: {small.maximumHits}/{small.trials} − {small.minimumHits}/{small.trials} = {small.width}/{small.trials},
            about {decimal.format(100 * small.width / small.trials)} percentage points.</p>
        <p>Larger runs: {large.maximumHits}/{large.trials} − {large.minimumHits}/{large.trials} = {large.width}/{large.trials},
            about {decimal.format(100 * large.width / large.trials)} percentage points.</p>
        <p>With independent trials and a fixed chance, a single hit changes the fraction by less in a larger run.
            {' '}Relative frequencies generally cluster closer to the model chance over many trials.</p>
        <p>{movedAway
            ? `Here a larger run at about ${percent.format(rate(furthestLarge))} is farther from the model chance than a smaller run at about ${percent.format(rate(closestSmall))}.`
            : 'A larger run can still give an estimate farther from the model chance than a smaller run.'}
            {' '}Each run has its own random variation.</p>
    </section>;
}

export function TrialCountInterpretationCore({payload}: {payload: Payload}) {
    const {problem: {data}, isSolutionView} = payload;
    if (!isRepeatedChanceRunsProblem(data) || data.source !== 'observation') {
        throw new ViewValidationError(VIEW_ID, 'Expected observed independent trials in two batch sizes under one fixed chance model.');
    }
    const {model, batches, experiment} = data;
    const reference = model.eventOutcomes / model.equiprobableOutcomes;
    const setting = experiment === 'spinner'
        ? `A spinner has ${model.equiprobableOutcomes} equal sectors, ${model.eventOutcomes} of them teal. A hit is landing on teal. Each spin is independent.`
        : `A bag has ${model.equiprobableOutcomes} tokens, ${model.eventOutcomes} of them teal. A hit is drawing a teal token. Each token is replaced before the next draw, and the bag is mixed.`;
    return <main className="w-[760px] max-w-full space-y-3 rounded-lg border border-slate-200 bg-white p-5 text-lg text-slate-900">
        <h1 className="text-2xl font-semibold">Compare estimates from repeated trials</h1>
        <p>{setting} The model chance is {percent.format(reference)}.</p>
        <div className="grid gap-3 sm:grid-cols-2"><BatchTable runs={batches[0]} label="Smaller runs" />
            <BatchTable runs={batches[1]} label="Larger runs" /></div>
        <RatePlot batches={batches} reference={reference} answer={isSolutionView} />
        {isSolutionView ? <ReliabilityProof data={data} />
            : <p>Compare the spread of the estimates from smaller and larger runs. Explain why more trials usually make the estimate more stable,
                and why one larger run might still be farther from the model chance.</p>}
    </main>;
}

const View = withConfig(TrialCountInterpretationViewSchema, TrialCountInterpretationCore);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: Payload) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload} />);
};
