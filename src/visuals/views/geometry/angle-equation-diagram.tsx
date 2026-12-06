import type {AngleEquationConfigurationProblem, AngleEquationMarkedAngle, AngleEquationRayLabel} from '../../../types/problems.ts';
import {counterclockwiseAngleArc, pointOnAngleCircle} from './helpers.ts';

const colors = ['#047857', '#4338ca'] as const;
const labels = ['A', 'B', 'C', 'D'] as const;

export const nameOfMarkedAngle = ({fromRay, toRay}: AngleEquationMarkedAngle): string => `${fromRay}O${toRay}`;
export const angleEquationColor = (index: number): string => colors[index]!;

export function AngleEquationDiagram({data}: {data: AngleEquationConfigurationProblem}) {
    const vertical = data.profile === 'vertical';
    const cx = 315, cy = vertical ? 174 : 211;
    const rayLength = 145;
    const directions = labels.flatMap(label => data.rays[label] === undefined ? [] : [{label, heading: data.rays[label]!}]);
    const point = (r: number, heading: number) => pointOnAngleCircle(cx, cy, r, heading);
    const atRay = (label: AngleEquationRayLabel) => data.rays[label]!;
    const rightEdge = point(20, atRay('A')), upperEdge = point(20, atRay('C'));
    const rightCorner = {x: rightEdge.x + upperEdge.x - cx, y: rightEdge.y + upperEdge.y - cy};
    const wholeLabel = data.profile === 'adjacent' ? point(150, data.wholeDegrees / 4) : undefined;

    return <svg viewBox={`0 0 630 ${vertical ? 348 : 253}`} className="w-full" role="img"
        aria-label="Marked angles formed by labeled rays through O" data-role="angle-equation-diagram">
        <defs>
            <marker id="angle-equation-ray-arrow" markerWidth="7" markerHeight="7" refX="5" refY="3" orient="auto">
                <path d="M0,0 L0,6 L6,3 z" fill="#334155" />
            </marker>
        </defs>
        {directions.map(({label, heading}) => {
            const end = point(rayLength, heading);
            const text = point(rayLength + 17, heading);
            return <g key={label} data-role="angle-equation-ray" data-ray-label={label}>
                <line x1={cx} y1={cy} x2={end.x} y2={end.y} stroke="#334155" strokeWidth="2.5" markerEnd="url(#angle-equation-ray-arrow)" />
                <text x={text.x} y={text.y + 6} textAnchor="middle" fill="#0f172a" fontSize="18" fontWeight="700">{label}</text>
            </g>;
        })}
        <circle cx={cx} cy={cy} r="4" fill="#0f172a" />
        <text x={cx + (vertical ? 12 : -15)} y={cy + 23} fill="#0f172a" fontSize="18" fontWeight="700">O</text>
        {data.profile === 'complementary' && <polyline
            points={`${rightEdge.x},${rightEdge.y} ${rightCorner.x},${rightCorner.y} ${upperEdge.x},${upperEdge.y}`}
            stroke="#334155" strokeWidth="2" fill="none" data-role="angle-equation-right-angle-mark" />}
        {data.angles.map((angle, index) => {
            const from = atRay(angle.fromRay), to = atRay(angle.toRay);
            const text = point(88, (from + to) / 2);
            return <g key={index} data-role="angle-equation-marked-angle">
                <path d={counterclockwiseAngleArc(cx, cy, 60, from, to)} stroke={angleEquationColor(index)} strokeWidth="3" fill="none" />
                <text x={text.x} y={text.y + 5} textAnchor="middle" fill={angleEquationColor(index)} fontSize="17" fontWeight="700">
                    ∠{nameOfMarkedAngle(angle)}
                </text>
            </g>;
        })}
        {data.profile === 'adjacent' && wholeLabel && <g data-role="angle-equation-given-whole">
            <path d={counterclockwiseAngleArc(cx, cy, 128, atRay('A'), atRay('C'))} stroke="#9a3412" strokeWidth="2" fill="none" />
            <text x={wholeLabel.x} y={wholeLabel.y + 5} textAnchor="middle" fill="#9a3412" fontSize="18" fontWeight="700">{data.wholeDegrees}°</text>
        </g>}
    </svg>;
}
