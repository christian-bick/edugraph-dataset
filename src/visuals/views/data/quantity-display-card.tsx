import type {ReactNode} from 'react';
import type {QuantitativeDisplayProblem} from '../../../types/problems.ts';

export function DisplayCard({children}: {children: ReactNode}) {
    return <main className="w-[720px] max-w-[96vw] space-y-4 rounded-lg border border-slate-200 bg-white p-5 text-lg">
        {children}
    </main>;
}

export function DisplayValues({data}: {data: QuantitativeDisplayProblem}) {
    return <table className="border-collapse text-center">
        <thead><tr><th className="px-3">{data.quantity} ({data.unit})</th>
            {data.data.map(({name}) => <th className="px-3" key={name}>{name}</th>)}</tr></thead>
        <tbody><tr><th className="border-t border-slate-300 px-3 text-left">Value</th>
            {data.data.map(({name, value}) => <td className="border-t border-slate-300 px-3" key={name}>{value}</td>)}</tr></tbody>
    </table>;
}

export function QuantityDisplay({data, increment, blank = false, hideReference = false}: {
    data: QuantitativeDisplayProblem; increment: number; blank?: boolean; hideReference?: boolean;
}) {
    const bottom = 175;
    const plotHeight = 138;
    const axisStart = 59;
    const axisEnd = 306;
    const xAt = (index: number) => axisStart + (index + 1) * 67;
    const yAt = (value: number) => bottom - plotHeight * (value - data.reference) / (increment * data.intervals);
    const coordinate = data.display === 'coordinate-axis';
    return <svg viewBox={coordinate ? '0 0 320 244' : '0 0 320 214'} className="w-full max-w-[340px]"
        aria-label={data.quantity} role="img">
        <text x="10" y="18" fontSize="13">{data.quantity} ({data.unit})</text>
        {Array.from({length: data.intervals + 1}, (_, interval) => {
            const value = data.reference + interval * increment;
            const y = yAt(value);
            return <g key={interval}>
                <path d={`M${axisStart - 4} ${y} H${axisEnd}`} stroke="#cbd5e1" />
                {(!blank || (interval === 0 && !hideReference)) && <text x={axisStart - 8} y={y + 4}
                    textAnchor="end" fontSize="13">{value}</text>}
            </g>;
        })}
        <path d={`M${axisStart} ${bottom - plotHeight - 8} V${bottom} H${axisEnd}`} fill="none" stroke="#334155" strokeWidth="2" />
        {data.data.map(({name, value}, index) => {
            const x = xAt(index);
            const y = yAt(value);
            const fill = index === 1 ? '#c2410c' : '#1d4ed8';
            return <g key={name}>
                {!blank && (data.display === 'bar-graph'
                    ? <rect x={x - 14} y={y} width="28" height={bottom - y} fill={fill} />
                    : <circle cx={x} cy={y} r="5" fill={fill} />)}
                {coordinate && <text x={x} y={bottom + 13} textAnchor="middle" fontSize="12">{index + 1}</text>}
                <text x={x} y={bottom + (coordinate ? 26 : 14)} textAnchor="middle" fontSize="11">
                    {name.split(' ').map((word, wordIndex) => <tspan key={wordIndex} x={x}
                        dy={wordIndex === 0 ? 0 : 13}>{word}</tspan>)}
                </text>
            </g>;
        })}
        {coordinate && <text x="192" y="238" textAnchor="middle" fontSize="11">Observation number</text>}
    </svg>;
}
