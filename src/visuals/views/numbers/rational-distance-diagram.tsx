import type {RationalLineRelationProblem, SignedRational} from '../../../types/problems.ts';
import {formatSignedRational as numeral} from './signed-meaning-helpers.ts';

export type RationalDistanceProblem = Extract<RationalLineRelationProblem, {relation: 'distance'}>;

export function distanceDifferenceText(first: SignedRational, second: SignedRational): string {
    return `(${numeral(first)}) − (${numeral(second)})`;
}

/** The supplied tick indices determine the exact scale and segment endpoints. */
export function RationalDistanceDiagram({data, showPoints, unit}: {
    data: RationalDistanceProblem;
    showPoints: boolean;
    unit?: string;
}) {
    const {axis, start, end} = data;
    const x = (tickIndex: number) => 38 + tickIndex * 584 / (axis.ticks.length - 1);
    const points = [{name: 'A', tick: start.tickIndex}, {name: 'B', tick: end.tickIndex}];
    return <svg viewBox="0 0 660 118" className="mt-4 h-auto w-full rounded-lg border border-slate-200 bg-white"
        role="img" aria-label="Signed number line with equal steps" data-role="rational-distance-line">
        <line x1="20" x2="638" y1="53" y2="53" stroke="#334155" strokeWidth="2" />
        <polygon points="644,53 634,48 634,58" fill="#334155" />
        {axis.ticks.map((tick, index) => <g key={index}>
            <line x1={x(index)} x2={x(index)} y1="47" y2="59" stroke="#334155" />
            <text x={x(index)} y="79" textAnchor="middle" fill="#334155" fontSize="16"
                fontWeight={index === axis.zeroIndex ? '700' : '400'}>{numeral(tick)}</text>
        </g>)}
        {showPoints && <>
            <line x1={x(start.tickIndex)} x2={x(end.tickIndex)} y1="53" y2="53" stroke="#4338ca" strokeWidth="4"
                data-role="rational-distance-segment" />
            {points.map(({name, tick}) => <g key={name} data-role="rational-distance-point">
                <circle cx={x(tick)} cy="53" r="5" fill="#4338ca" />
                <text x={x(tick)} y="34" textAnchor="middle" fill="#3730a3" fontSize="17" fontWeight="700">{name}</text>
            </g>)}
        </>}
        {unit && <text x="635" y="104" textAnchor="end" fill="#334155" fontSize="15">{unit}</text>}
    </svg>;
}
