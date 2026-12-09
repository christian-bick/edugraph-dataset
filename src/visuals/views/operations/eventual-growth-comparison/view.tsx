import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {CoordinatePlot, ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {EventualGrowthComparisonViewSchema} from './spec.ts';
import '../../../../tailwind.css';

type Payload = ViewRenderPayload<'eventual-growth-comparison'>;
export function EventualGrowthComparison({payload}: {payload: Payload}) {
    const {degree, factor, shift, coefficient, base, horizon, checkpoints} = payload.problem.data;
    const points = Array.from({length: 91}, (_, i) => {
        const x = (horizon + 2) * i / 90;
        return {x, polynomial: factor * (x + shift) ** degree, exponential: coefficient * base ** x};
    });
    const first = points.map(({x, polynomial}) => ({x, y: polynomial}));
    const second = points.map(({x, exponential}) => ({x, y: exponential}));
    const start = checkpoints[0]!, last = checkpoints.at(-1)!;
    const atHorizon = checkpoints.find(point => point.input === horizon)!;
    const next = checkpoints.find(point => point.input === horizon + 1)!;
    return <ExerciseCard title="Compare eventual growth">
        <p>For x ≥ 0, compare P(x) = {factor}(x + {shift}){degree > 1 && <sup>{degree}</sup>}
            {' '}and E(x) = {coefficient} · {base}<sup>x</sup>.</p>
        <div className="grid grid-cols-2 gap-3">
            <CoordinatePlot line={first} scalePoints={[...first, ...second]} xLabel="x" yLabel="P(x)" />
            <CoordinatePlot line={second} scalePoints={[...first, ...second]} xLabel="x" yLabel="E(x)" />
        </div>
        <table className="w-full text-center tabular-nums">
            <thead><tr><th>x</th><th>P(x)</th><th>E(x)</th></tr></thead>
            <tbody>{checkpoints.map(row => <tr key={row.input}><th>{row.input}</th>
                <td>{row.polynomial}</td><td>{row.exponential}</td>
            </tr>)}</tbody>
        </table>
        <p>Compare the two graphs on their common scale and the last three rows of the table.
            What pattern do you see in the gap between the outputs? Use that pattern to predict which function will
            stay larger and how the gap will change at each one-unit step beyond the table.</p>
        {payload.isSolutionView && <WorkedAnswer>
            <p>At x = 0, P starts at {start.polynomial} and E at {start.exponential}. On the common graph scale,
                E overtakes P and pulls away. In the last three rows the gaps E − P grow from
                {' '}{atHorizon.exponential} − {atHorizon.polynomial} to {next.exponential} − {next.polynomial}
                {' '}to {last.exponential} − {last.polynomial}. This pattern suggests E will stay above P
                and their vertical gap will keep growing.</p>
            <p>The growth laws confirm the ordering. At {horizon}, E({horizon}) = {atHorizon.exponential} &gt; {next.polynomial}
                {' '}= P({next.input}). E multiplies by {base} at each step. The next factor for P is
                {' '}{last.polynomial}/{next.polynomial} &lt; {base}, and its step factor
                {' '}[1 + 1/(x + {shift})]<sup>{degree}</sup> decreases as x increases.
                Thus E(n) &gt; P(n + 1) for every integer n ≥ {horizon}. Both laws increase, so E stays ahead
                between those inputs as well.</p>
            <p>Beyond x = {next.input}, E starts each one-unit step larger and multiplies by a larger factor.
                Both factors exceed 1, so E gains more than P in each such step and the gap grows.</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}
const View = withConfig(EventualGrowthComparisonViewSchema, EventualGrowthComparison);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: Payload) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload} />);
};
