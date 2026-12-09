import type {ComplexPlanePoint, PlaneSurd, PolarPlanePoint} from '../../../types/complex-plane-problems.ts';
import {toExactPoint} from '../../../types/complex-plane-problems.ts';
import {SquareCoordinateGrid} from './square-coordinate-grid.tsx';

export function exactSurd({coefficient, radicand}: PlaneSurd): string {
    if (!coefficient) return '0';
    const sign = coefficient < 0 ? '−' : '', magnitude = Math.abs(coefficient);
    const denominator = Number.isInteger(magnitude) ? 1 : 2;
    const numerator = magnitude * denominator;
    const body = radicand === 1 ? String(numerator) : (numerator === 1 ? '' : numerator) + '√' + radicand;
    return sign + body + (denominator === 1 ? '' : '/2');
}
export function exactComplex(z: ComplexPlanePoint): string {
    const real = exactSurd(z.real);
    if (!z.imaginary.coefficient) return real;
    const magnitude = exactSurd({...z.imaginary, coefficient: Math.abs(z.imaginary.coefficient)});
    const imaginary = (magnitude === '1' ? '' : magnitude.includes('/') ? '(' + magnitude + ')' : magnitude) + 'i';
    if (!z.real.coefficient) return (z.imaginary.coefficient < 0 ? '−' : '') + imaginary;
    return real + (z.imaginary.coefficient < 0 ? ' − ' : ' + ') + imaginary;
}
export const polarExpression = (p: PolarPlanePoint) => p.radius + '(cos(' + p.givenAngle + '°) + i sin(' + p.givenAngle + '°))';
export const origin = toExactPoint({real: 0, imaginary: 0});
const value = (s: PlaneSurd) => s.coefficient * Math.sqrt(s.radicand);
type Marker = {point: ComplexPlanePoint; label: string; solution?: boolean};
export type Edge = {from: ComplexPlanePoint; to: ComplexPlanePoint; solution?: boolean; dashed?: boolean; arrow?: boolean};
type Turn = {from: number; by: number; caption: string};
export function ComplexGrid({extent, markers = [], edges = [], turn, note}: {
    extent: number; markers?: Marker[]; edges?: Edge[]; turn?: Turn; note?: string;
}) {
    const blue = '#1e40af', green = '#047857';
    return <SquareCoordinateGrid extent={extent} xLabel="Real axis" yLabel="Imaginary axis">{({x, y}) => {
        const px = (p: ComplexPlanePoint) => x(value(p.real)), py = (p: ComplexPlanePoint) => y(value(p.imaginary));
        const circleAt = (angle: number) => [x(0) + 32 * Math.cos(angle * Math.PI / 180), y(0) - 32 * Math.sin(angle * Math.PI / 180)];
        const start = circleAt(turn?.from ?? 0), end = circleAt((turn?.from ?? 0) + (turn?.by ?? 0));
        const positions = new Map<string, Marker[]>();
        markers.forEach(m => {const key = px(m.point) + ',' + py(m.point); positions.set(key, [...(positions.get(key) ?? []), m]);});
        return <g>
            <defs>{[blue, green].map((color, i) => <marker key={color} id={'complex-arrow-' + i} markerWidth="7" markerHeight="7"
                refX="6" refY="3" orient="auto" markerUnits="userSpaceOnUse"><path d="M 0 0 L 6 3 L 0 6 Z" fill={color}/></marker>)}</defs>
            {edges.map((e, i) => <line key={i} x1={px(e.from)} y1={py(e.from)} x2={px(e.to)} y2={py(e.to)}
                stroke={e.solution ? green : blue} strokeWidth={e.solution ? 2.8 : 2} strokeDasharray={e.dashed ? '5 3' : undefined}
                markerEnd={e.arrow ? 'url(#complex-arrow-' + (e.solution ? 1 : 0) + ')' : undefined}/>)}
            {turn && <path d={'M ' + start.join(' ') + ' A 32 32 0 ' + (Math.abs(turn.by) > 180 ? 1 : 0) + ' ' + (turn.by < 0 ? 1 : 0) + ' ' + end.join(' ')}
                fill="none" stroke={green} strokeWidth="2" markerEnd="url(#complex-arrow-1)"/>}
            {[...positions].map(([key, group]) => {const m = group[0]!, color = group.some(item => item.solution) ? green : blue;
                return <g key={key}><circle cx={px(m.point)} cy={py(m.point)} r="3.5" fill={color}/>
                    <text x={px(m.point) + 7} y={py(m.point) - 8} fontSize="16" fontWeight="600" fill={color}
                        paintOrder="stroke" stroke="white" strokeWidth="3">{group.map(m => m.label).join(' = ')}</text></g>;})}
            {(note || turn) && <text x="54" y="16" fontSize="14" fontWeight="600" fill={green}>{turn?.caption ?? note}</text>}
        </g>;
    }}</SquareCoordinateGrid>;
}
