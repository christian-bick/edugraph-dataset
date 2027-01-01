import type {ReactNode} from 'react';
import type {FunctionPoint, FunctionSegment} from '../../types/functions-and-bivariate-statistics.ts';

export function ExerciseCard({title, children}: {title: string; children: ReactNode}) {
    return <main className="w-[760px] max-w-[96vw] rounded-xl border border-slate-200 bg-white p-5 text-lg leading-snug text-slate-900">
        <h1 className="mb-3 text-2xl font-semibold">{title}</h1>
        <div className="space-y-3">{children}</div>
    </main>;
}

export function WorkedAnswer({children}: {children: ReactNode}) {
    return <section className="space-y-2 rounded-lg border border-emerald-300 bg-emerald-50 p-3" aria-label="Worked answer">{children}</section>;
}

export function NumberPairsTable({points, xLabel = 'Input x', yLabel = 'Output y'}: {
    points: readonly FunctionPoint[]; xLabel?: string; yLabel?: string;
}) {
    return <table className="border-collapse bg-white text-center">
        <thead><tr className="bg-slate-100">{[xLabel, yLabel].map((label, index) =>
            <th key={index} scope="col" className="border border-slate-300 px-3 py-1">{label}</th>)}</tr></thead>
        <tbody>{points.map(({x, y}, index) => <tr key={index}>
            <td className="border border-slate-300 px-2 py-0.5">{x}</td>
            <td className="border border-slate-300 px-2 py-0.5">{y}</td>
        </tr>)}</tbody>
    </table>;
}

function axis(values: readonly number[], showOrigin = true) {
    const low = showOrigin ? Math.min(0, ...values) : Math.min(...values);
    const high = showOrigin ? Math.max(1, ...values) : Math.max(low + 1, ...values);
    const rawStep = (high - low) / 6;
    const scale = 10 ** Math.floor(Math.log10(rawStep));
    const step = ([1, 2, 5, 10].find(candidate => candidate * scale >= rawStep) ?? 10) * scale;
    const min = Math.floor(low / step) * step;
    const max = Math.ceil(high / step) * step;
    return {min, max, ticks: Array.from({length: Math.round((max - min) / step) + 1}, (_, index) => min + index * step)};
}

function tickMarkings(ticks: readonly number[], marked: readonly number[], position: (n: number) => number) {
    const additional = [...new Set(marked)].filter(value => !ticks.includes(value));
    return [
        ...ticks.map(value => ({value, guide: false, labeled: marked.includes(value)
            || additional.every(mark => Math.abs(position(value) - position(mark)) >= 15)})),
        ...additional.map(value => ({value, guide: true, labeled: true}))
    ];
}

export function CoordinatePlot({
    scalePoints, points = [], line = [], segments = [], gaps = [], labeledPoints = [], markedEndpoints = [],
    includeMarkedTicks = false, xLabel = 'Input x', yLabel = 'Output y', annotations
}: {
    scalePoints: readonly FunctionPoint[];
    points?: readonly FunctionPoint[];
    line?: readonly FunctionPoint[];
    segments?: readonly FunctionSegment[];
    gaps?: readonly Readonly<{point: FunctionPoint; predicted: number}>[];
    labeledPoints?: readonly FunctionPoint[];
    markedEndpoints?: readonly FunctionPoint[];
    includeMarkedTicks?: boolean;
    xLabel?: string;
    yLabel?: string;
    annotations?: (project: {x: (value: number) => number; y: (value: number) => number}) => ReactNode;
}) {
    const xAxis = axis(scalePoints.map(point => point.x));
    const yAxis = axis(scalePoints.map(point => point.y), gaps.length === 0);
    const left = 60, right = 412, top = 14, bottom = 184;
    const x = (n: number) => left + (n - xAxis.min) * (right - left) / (xAxis.max - xAxis.min);
    const y = (n: number) => bottom - (n - yAxis.min) * (bottom - top) / (yAxis.max - yAxis.min);
    const xTicks = tickMarkings(xAxis.ticks, includeMarkedTicks ? markedEndpoints.map(point => point.x) : [], x);
    const yTicks = tickMarkings(yAxis.ticks, includeMarkedTicks ? markedEndpoints.map(point => point.y) : [], y);
    const plotPoint = (p: FunctionPoint) => `${x(p.x)},${y(p.y)}`;
    const multiplicities = new Map<string, {point: FunctionPoint; count: number}>();
    for (const point of points) {
        const key = plotPoint(point);
        const record = multiplicities.get(key);
        if (record) record.count++;
        else multiplicities.set(key, {point, count: 1});
    }
    const tickLabel = (n: number) => Number(n.toFixed(5));
    return <svg viewBox="0 0 442 226" className="h-auto w-full max-w-[500px] rounded-md border border-slate-200 bg-white"
        role="img" aria-label={`Coordinate graph of ${yLabel} against ${xLabel}`}>
        {xTicks.map(({value, guide, labeled}) => <g key={value}>
            <line x1={x(value)} x2={x(value)} y1={top} y2={bottom} stroke={guide ? '#64748b' : '#cbd5e1'} strokeDasharray={guide ? '3 3' : undefined} />
            {labeled && <text x={x(value)} y={bottom + 15} textAnchor="middle" fontSize="12">{tickLabel(value)}</text>}</g>)}
        {yTicks.map(({value, guide, labeled}) => <g key={value}>
            <line x1={left} x2={right} y1={y(value)} y2={y(value)} stroke={guide ? '#64748b' : '#cbd5e1'} strokeDasharray={guide ? '3 3' : undefined} />
            {labeled && <text x={left - 7} y={y(value) + 4} textAnchor="end" fontSize="12">{tickLabel(value)}</text>}</g>)}
        <line x1={x(0)} x2={x(0)} y1={top} y2={bottom} stroke="#334155" strokeWidth="1.5" />
        <line x1={left} x2={right} y1={y(Math.min(yAxis.max, Math.max(yAxis.min, 0)))}
            y2={y(Math.min(yAxis.max, Math.max(yAxis.min, 0)))} stroke="#334155" strokeWidth="1.5" />
        <text x={(left + right) / 2} y="216" textAnchor="middle" fontSize="14">{xLabel}</text>
        <text transform="translate(15 99) rotate(-90)" textAnchor="middle" fontSize="14">{yLabel}</text>
        {line.length > 1 && <polyline points={line.map(plotPoint).join(' ')} fill="none" stroke="#1e40af" strokeWidth="3" />}
        {segments.map(({start, end, control}, index) => <path key={index}
            d={`M ${plotPoint(start)} ${control ? `Q ${plotPoint(control)}` : 'L'} ${plotPoint(end)}`}
            stroke="#1e40af" strokeWidth="3" fill="none" />)}
        {gaps.map(({point, predicted}, index) => <line key={index}
            x1={x(point.x)} y1={y(predicted)} x2={x(point.x)} y2={y(point.y)}
            stroke="#b45309" strokeWidth="3" />)}
        {[...multiplicities].map(([key, {point, count}]) => <g key={key}>
            <circle cx={x(point.x)} cy={y(point.y)} r={gaps.length > 0 ? 2 : 4} fill="#172554" />
            {count > 1 && <text x={x(point.x) + 6} y={y(point.y) - 6} fontSize="13">×{count}</text>}
        </g>)}
        {markedEndpoints.map(point => <rect key={plotPoint(point)} x={x(point.x) - 5} y={y(point.y) - 5}
            width="10" height="10" rx="1" fill="#9a3412" stroke="#fff" strokeWidth="1.5" />)}
        {labeledPoints.map(point => {
            const rightHalf = x(point.x) > (right + left) / 2;
            return <text key={plotPoint(point)} x={x(point.x) + (rightHalf ? -7 : 7)} y={y(point.y) + (y(point.y) < top + 20 ? 15 : -7)}
                textAnchor={rightHalf ? 'end' : 'start'} fontSize="13" paintOrder="stroke" stroke="#fff" strokeWidth="3" fill="#0f172a">
                ({point.x}, {point.y})
            </text>;
        })}
        {annotations?.({x, y})}
    </svg>;
}

export function equationText(slope: number, intercept: number) {
    const variable = slope === 1 ? 'x' : slope === -1 ? '−x' : `${slope}x`;
    if (slope === 0) return `y = ${intercept}`;
    if (intercept === 0) return `y = ${variable}`;
    return `y = ${variable} ${intercept > 0 ? '+' : '−'} ${Math.abs(intercept)}`;
}
