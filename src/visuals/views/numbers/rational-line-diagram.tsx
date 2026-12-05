import type {SignedRationalAxis, SignedRationalLocation} from '../../../types/problems.ts';
import {formatSignedRational} from './signed-meaning-helpers.ts';

function MovementArrow({from, to, y, returning}: {from: number; to: number; y: number; returning: boolean}) {
    const tailOfArrowhead = to - Math.sign(to - from) * 10;
    const color = returning ? '#a16207' : '#047857';
    return <g data-role={returning ? 'return-move' : 'solution-move'}>
        <line x1={from} x2={to} y1={y} y2={y} stroke={color} strokeWidth="3" strokeDasharray={returning ? '6 4' : undefined} />
        <polygon points={`${to},${y} ${tailOfArrowhead},${y - 6} ${tailOfArrowhead},${y + 6}`} fill={color} />
    </g>;
}

/** Supplied tick indices determine all positions. Only screen coordinates are calculated here. */
export function RationalLineDiagram({axis, start, end, showReturn}: {
    axis: SignedRationalAxis;
    start: SignedRationalLocation;
    end?: SignedRationalLocation;
    showReturn?: boolean;
}) {
    const x = (index: number) => 50 + index * 600 / (axis.ticks.length - 1);
    const startX = x(start.tickIndex);
    return <svg className="mt-4 w-full rounded-lg border border-slate-200 bg-white" data-role="rational-line"
        viewBox="0 0 700 160" aria-label="Signed number line with equal steps">
        <line x1="30" x2="668" y1="97" y2="97" stroke="#334155" strokeWidth="2" />
        <polygon points="675,97 665,92 665,102" fill="#334155" />
        {axis.ticks.map((tick, index) => <g key={index} data-tick-index={index}>
            <line x1={x(index)} x2={x(index)} y1="90" y2="104" stroke="#334155" strokeWidth="1.5" />
            <text x={x(index)} y="126" textAnchor="middle" fill="#334155" fontSize="16">{formatSignedRational(tick)}</text>
        </g>)}
        <circle data-role="start-point" data-tick-index={start.tickIndex} cx={startX} cy="97" r="5" fill="#4338ca" />
        <text x={startX} y="148" textAnchor="middle" fill="#4338ca" fontSize="15" fontWeight="700">Start</text>
        {end && <g data-role="endpoint" data-tick-index={end.tickIndex}>
            <MovementArrow from={startX} to={x(end.tickIndex)} y={showReturn ? 35 : 57} returning={false} />
            {showReturn && <MovementArrow from={x(end.tickIndex)} to={startX} y={65} returning={true} />}
            <line x1={startX} x2={startX} y1={showReturn ? 30 : 52} y2="90" stroke="#64748b" strokeDasharray="3 4" />
            <line x1={x(end.tickIndex)} x2={x(end.tickIndex)} y1={showReturn ? 30 : 52} y2="90" stroke="#64748b" strokeDasharray="3 4" />
            <circle cx={x(end.tickIndex)} cy="97" r="5" fill="#047857" />
            <text x={x(end.tickIndex)} y="148" textAnchor="middle" fill="#047857" fontSize="15" fontWeight="700">End</text>
        </g>}
    </svg>;
}
