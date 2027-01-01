import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isRepeatedChanceRunsProblem} from '../../../../types/problem-guards/repeated-chance-runs.ts';
import type {RepeatedChanceRunsProblem} from '../../../../types/repeated-chance-runs.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {SimulationRunDecisionViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'simulation-run-decision';
type Payload = ViewRenderPayload<typeof VIEW_ID>;
type Simulated = Extract<RepeatedChanceRunsProblem, {source: 'simulation'}>;
const events: Record<Simulated['experiment'], string> = {
    'board-race': 'the game token reaches the finish within ten turns',
    'robot-route': 'the robot reaches its destination before the timer ends',
    'target-drop': 'the dropped token lands inside the target'
};
const percent = new Intl.NumberFormat('en', {style: 'percent', maximumFractionDigits: 1});

function RunTable({runs, answer}: {runs: Simulated['runs']; answer: boolean}) {
    const headers = ['Run', 'Hits', 'Valid trials', 'Discarded attempts', ...(answer ? ['Hit rate'] : [])];
    return <table className="w-full border-collapse text-center text-base" data-role="simulation-runs">
        <thead className="bg-slate-100"><tr>{headers.map(header =>
            <th key={header} scope="col" className="border border-slate-300 px-2 py-2">{header}</th>)}</tr></thead>
        <tbody>{runs.map((run, index) => <tr key={run.trials + '/' + index}>
            <th scope="row" className="border border-slate-300 px-2 py-2">{index + 1}</th>
            <td className="border border-slate-300 px-2">{run.hits}</td>
            <td className="border border-slate-300 px-2">{run.trials}</td>
            <td className="border border-slate-300 px-2">{run.discarded}</td>
            {answer && <td className="border border-slate-300 px-2">{percent.format(run.hits / run.trials)}</td>}
        </tr>)}</tbody>
    </table>;
}

function PooledDecision({data}: {data: Simulated}) {
    const {runs, benchmark} = data;
    const hits = runs.reduce((sum, run) => sum + run.hits, 0);
    const trials = runs.reduce((sum, run) => sum + run.trials, 0);
    const left = hits * benchmark.denominator, right = trials * benchmark.numerator;
    const comparison = left > right ? '>' : left < right ? '<' : '=';
    const conclusion = left > right ? 'The pooled estimate is above the benchmark.'
        : left < right ? 'The pooled estimate is below the benchmark.' : 'The pooled estimate equals the benchmark.';
    const rates = runs.map(run => run.hits / run.trials);
    return <section className="space-y-2 rounded-lg border border-emerald-300 bg-emerald-50 p-3" data-role="pooled-decision">
        <h2 className="text-xl font-semibold">{conclusion}</h2>
        <p data-role="pooled-estimate">Pooled estimate: {hits} hits ÷ {trials} valid trials = {hits}/{trials} (about {percent.format(hits / trials)}).</p>
        <p>Compare {hits} × {benchmark.denominator} with {trials} × {benchmark.numerator}. Since {left} {comparison} {right}, the estimate is {comparison} {benchmark.numerator}/{benchmark.denominator}.</p>
        <p>The individual rates run from about {percent.format(Math.min(...rates))} to {percent.format(Math.max(...rates))}.
            {' '}Pooling weights each valid trial equally, so larger runs contribute more. Discarded attempts stay outside the denominator.
            {' '}The estimated chance may change with another set of runs.</p>
    </section>;
}

export function SimulationRunDecisionCore({payload}: {payload: Payload}) {
    const {problem: {data}, isSolutionView} = payload;
    if (!isRepeatedChanceRunsProblem(data) || data.source !== 'simulation') {
        throw new ViewValidationError(VIEW_ID, 'Expected valid simulated runs and a probability benchmark.');
    }
    const {benchmark, runs} = data;
    return <main className="w-[720px] max-w-full space-y-3 rounded-lg border border-slate-200 bg-white p-5 text-lg text-slate-900">
        <h1 className="text-2xl font-semibold">Compare simulation runs</h1>
        <p>A computer ran the same simulation in several batches. A hit means {events[data.experiment]}. Incomplete attempts were discarded.</p>
        <p>Benchmark: {benchmark.numerator}/{benchmark.denominator}.</p>
        <RunTable runs={runs} answer={isSolutionView} />
        {isSolutionView ? <PooledDecision data={data} />
            : <p>Does the event look more likely than the benchmark? Pool the hits and valid trials, compare the estimate with the benchmark,
                and explain what the variation across runs means for your decision.</p>}
    </main>;
}

const View = withConfig(SimulationRunDecisionViewSchema, SimulationRunDecisionCore);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: Payload) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload} />);
};
