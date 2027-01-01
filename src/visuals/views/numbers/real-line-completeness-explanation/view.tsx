import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isNestedIntervalCompletenessProblem} from '../../../../types/problem-guards/nested-interval-completeness.ts';
import type {NestedIntervalCompletenessProblem} from '../../../../types/real-number-problems.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {RealLineCompletenessExplanationViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const viewId = 'real-line-completeness-explanation';

function DiagonalNumberLine({data}: {data: NestedIntervalCompletenessProblem}) {
    const origin = 34;
    const unscaledUnit = 96;
    const unit = unscaledUnit * data.sideLength;
    const axisY = 126;
    const radius = Math.sqrt(data.radicand) * unscaledUnit;
    const diagonalX = origin + radius;
    const end = origin + 2 * unit + 12;
    return <svg viewBox="0 0 250 159" className="mx-auto w-full max-w-[330px]" role="img"
        aria-label="Diagonal d of a unit square transferred from zero to a scaled number line">
        <rect x={origin} y={axisY - unit} width={unit} height={unit} fill="#eff6ff" stroke="#64748b" strokeWidth="1.5" />
        <path d={`M${origin + unit},${axisY - unit} A${radius},${radius} 0 0 1 ${diagonalX},${axisY}`}
            fill="none" stroke="#047857" strokeWidth="2" strokeDasharray="4 3" />
        <line x1={origin} x2={origin + unit} y1={axisY} y2={axisY - unit} stroke="#047857" strokeWidth="2.5" />
        <text x={origin + unit / 2} y={axisY - unit - 8} fontSize="13" textAnchor="middle">{data.sideLength}</text>
        <text x={origin - 10} y={axisY - unit / 2} fontSize="13" textAnchor="middle">{data.sideLength}</text>
        <text x={origin + unit / 2 - 12} y={axisY - unit / 2 - 9} fontSize="13" fill="#047857">d</text>
        <path d={`M${origin - 8},${axisY} H${end} m-6,-4 l6,4 l-6,4`} fill="none" stroke="#334155" strokeWidth="2" />
        {[0, 1, 2].map(value => <g key={value} transform={`translate(${origin + value * unscaledUnit} 0)`}>
            <path d={`M0,${axisY - 5} v10`} stroke="#334155" />
            <text y={axisY + 21} fontSize="13" textAnchor="middle">{value}</text>
        </g>)}
        <circle cx={diagonalX} cy={axisY} r="4" fill="#047857" data-role="diagonal-point" />
        <text x={diagonalX} y={axisY + 21} fontSize="13" fill="#047857" textAnchor="middle">d</text>
    </svg>;
}

function decimal(numerator: number, places: number) {
    const digits = String(numerator).padStart(places + 1, '0');
    return places === 0 ? digits : `${digits.slice(0, -places)}.${digits.slice(-places)}`;
}

function IntervalTable({data}: {data: NestedIntervalCompletenessProblem}) {
    return <table className="m-auto w-full max-w-[330px] border-collapse text-center text-base tabular-nums">
        <thead className="border-b border-slate-400">
            <tr><th scope="col" className="py-1">Closed interval</th><th scope="col">Width</th></tr>
        </thead>
        <tbody className="divide-y divide-slate-200">
            {data.intervals.map(({lower, upper, places}) => <tr key={places} data-role="closed-interval">
                <td className="px-2 py-1">[{decimal(lower, places)}, {decimal(upper, places)}]</td>
                <td className="px-2 py-1">{decimal(upper - lower, places)}</td>
            </tr>)}
            <tr><td className="px-2 py-1">⋮</td><td className="px-2 py-1">⋮</td></tr>
        </tbody>
    </table>;
}

export function RealLineCompletenessExplanationCore({payload}: {payload: ViewRenderPayload<typeof viewId>}) {
    const data = payload.problem.data;
    if (!isNestedIntervalCompletenessProblem(data)) {
        throw new ViewValidationError(viewId, 'Expected closed nested decimal intervals bracketing the unit-square diagonal.');
    }

    return <ExerciseCard title="How do shrinking intervals locate an exact point?">
        <p>Transfer the unit-square diagonal to the number line, starting at zero. Its endpoint is <i>d</i>.</p>
        <div className="grid items-center gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3 sm:grid-cols-2">
            <DiagonalNumberLine data={data} />
            <IntervalTable data={data} />
        </div>
        <p>Continue the intervals by dividing the previous interval into ten equal closed pieces and keeping the piece containing <i>d</i>.
            Each step makes the width one tenth as large.</p>
        <p>Explain why exactly one real point belongs to every interval and why no rational point does.
            What can you conclude about any nested sequence of nonempty closed, bounded real intervals whose widths tend to zero?</p>
        {payload.isSolutionView && <WorkedAnswer>
            <p>The sides give <i>d</i>² = 1² + 1² = 2, so the exact position is <strong>√2</strong>.
                At each stage the squared left endpoint is below 2 and the squared right endpoint is above 2.
                Thus each closed interval contains this point.</p>
            <p>In the real numbers, completeness guarantees a common point whenever nonempty closed, bounded intervals are nested.
                If their widths tend to zero, eventually an interval is narrower than the distance between any two distinct points.
                Such an interval excludes at least one of the two, so the common point is unique.</p>
            <p>If <i>d</i> were a reduced fraction <i>a</i>/<i>b</i>, then <i>a</i>² = 2<i>b</i>², so <i>a</i> would be even.
                Substituting <i>a</i> = 2<i>k</i> makes <i>b</i>² = 2<i>k</i>², so <i>b</i> would also be even.
                The fraction would have a common factor of 2. Hence no rational number is the common point.</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}

export const RealLineCompletenessExplanation = withConfig(RealLineCompletenessExplanationViewSchema, RealLineCompletenessExplanationCore);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<typeof viewId>) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<RealLineCompletenessExplanation payload={payload} />);
};
