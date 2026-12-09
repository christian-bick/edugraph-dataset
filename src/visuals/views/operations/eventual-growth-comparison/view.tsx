import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {CoordinatePlot, ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {EventualGrowthComparisonViewSchema} from './spec.ts';
import '../../../../tailwind.css';

type Payload = ViewRenderPayload<'eventual-growth-comparison'>;
const View = withConfig(EventualGrowthComparisonViewSchema, ({payload}: {payload: Payload}) => {
    const {degree, factor, shift, coefficient, base, horizon, checkpoints} = payload.problem.data;
    const points = Array.from({length: 91}, (_, i) => {
        const x = (horizon + 1) * i / 90;
        return {x, polynomial: factor * (x + shift) ** degree, exponential: coefficient * base ** x};
    });
    const first = points.map(({x, polynomial}) => ({x, y: polynomial}));
    const second = points.map(({x, exponential}) => ({x, y: exponential}));
    const e = checkpoints.find(point => point.input === horizon)!.exponential;
    const p = checkpoints.find(point => point.input === horizon + 1)!.polynomial;
    const q = checkpoints.find(point => point.input === horizon + 2)!.polynomial;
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
        <p>Which function eventually stays larger? Use both representations and explain why the ordering persists outside the shown window.</p>
        {payload.isSolutionView && <WorkedAnswer>
            <p>The table shows P begins at least as large as E. On the common graph scale E rises above P.
                At n = {horizon}, E(n) = {e} &gt; {p} = P(n + 1).</p>
            <p>E multiplies by {base} per unit step. At n = {horizon}, P(n + 2)/P(n + 1) = {q}/{p} &lt; {base}.
                That ratio is [1 + 1/(n + 1 + {shift})]<sup>{degree}</sup>, which decreases as n increases.
                Therefore E(n) stays above P(n + 1) for every integer n ≥ {horizon}.</p>
            <p>Both functions increase. For a real x between n and n + 1, E(x) ≥ E(n) &gt; P(n + 1) ≥ P(x).
                This covers every x ≥ {horizon}.</p>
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
