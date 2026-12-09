import type {ReactNode} from 'react';
import type {FunctionComparison} from '../../../types/function-intersection-problems.ts';
import {isFunctionIntersectionProblem} from '../../../types/problem-guards/function-intersection.ts';
import type {FunctionIntersectionProblem} from '../../../types/problems.ts';
import {validateProblemData, ViewValidationError} from '../../helpers/validation.ts';
import {SquareCoordinateGrid} from './square-coordinate-grid.tsx';

const colors = {f: '#1e40af', g: '#9d174d'};
export const decimal = (n: number, precision = 4) => String(Number(n.toFixed(precision)));
const shift = (n: number) => n === 0 ? '' : n < 0 ? ` − ${decimal(-n)}` : ` + ${decimal(n)}`;
export function validateFunctionPair(id: string, data: unknown): asserts data is FunctionIntersectionProblem {
    validateProblemData(id, data, ['kind', 'family', 'domain', 'curves', 'table', 'roots']);
    if (!isFunctionIntersectionProblem(data)) throw new ViewValidationError(id, 'Expected valid common-domain graphs and root evidence.');
}

function rules(data: FunctionIntersectionProblem): readonly [ReactNode, ReactNode] {
    const u = `x${shift(-data.horizontalShift)}`, group = data.horizontalShift ? `(${u})` : u;
    const v = shift(data.verticalShift), level = decimal(data.level);
    const horizontal = decimal(data.table[0]!.g);
    switch (data.family) {
        case 'linear': return [`2${group}${v}`, `−${group}${shift(data.verticalShift + data.level)}`];
        case 'quadratic':
        case 'touching-quadratic': return [<>{group}<sup>2</sup>{v}</>, horizontal];
        case 'absolute': return [`2|${u}|${v}`, horizontal];
        case 'rational': return [`${level}/${group}${v}`, `${u}${v}`];
        case 'exponential': return [<>2<sup>{u}</sup>{v}</>, horizontal];
        case 'logarithmic': return [<>log<sub>2</sub>({u}){v}</>, horizontal];
    }
}

export function FunctionPremises({data}: {data: FunctionIntersectionProblem}) {
    const [f, g] = rules(data), {lower, upper, lowerOpen, excluded} = data.domain;
    return <div className="space-y-1 rounded-lg bg-slate-100 px-4 py-2">
        <div className="flex flex-wrap gap-x-8 font-serif text-xl"><span style={{color: colors.f}}>f(x) = {f}</span>
            <span style={{color: colors.g}}>g(x) = {g}</span></div>
        <p>Common domain: {lower} {lowerOpen ? '<' : '≤'} x ≤ {upper}{excluded.map(x => `, x ≠ ${x}`)}.</p>
    </div>;
}

export function IntersectionGraph({data, solved}: {data: FunctionIntersectionProblem; solved: boolean}) {
    return <figure><SquareCoordinateGrid extent={data.extent}>{({x, y}) => <>
        <defs><clipPath id="function-plot-window"><rect x={x(-data.extent)} y={y(data.extent)}
            width={x(data.extent) - x(-data.extent)} height={y(-data.extent) - y(data.extent)}/></clipPath></defs>
        <g clipPath="url(#function-plot-window)">
            {Array.from({length: 20 * data.extent + 1}, (_, i) => (i - 10 * data.extent) / 10).filter(t => !Number.isInteger(t))
                .map(t => <line key={t} x1={x(t)} x2={x(t)} y1={y(0) - 2} y2={y(0) + 2} stroke="#475569"/>)}
            {(['f', 'g'] as const).map(name => data.curves[name].map((points, i) => <polyline key={name + i}
                aria-label={`Graph of ${name}, branch ${i + 1}`} fill="none" stroke={colors[name]} strokeWidth="2.6"
                strokeDasharray={name === 'g' ? '7 3' : undefined}
                points={points.map(p => `${x(p.x).toFixed(2)},${y(p.y).toFixed(2)}`).join(' ')}/>))}
            {data.table.filter(row => row.f === null).map(row => <circle key={row.x} cx={x(row.x)} cy={y(row.g)} r="3.8"
                fill="white" stroke={colors.g} strokeWidth="2"/>)}
            {solved && data.roots.map(({point}) => <g key={point.x} data-role="common-point">
                <line x1={x(point.x)} y1={y(point.y)} x2={x(point.x)} y2={y(0)} stroke="#065f46" strokeDasharray="3 3"/>
                <circle cx={x(point.x)} cy={y(point.y)} r="4.3" fill="#065f46" stroke="white" strokeWidth="1.5"/>
            </g>)}
        </g>
    </>}</SquareCoordinateGrid><figcaption className="text-center text-sm text-slate-700">Solid blue: f. Dashed red: g.
        Small x-axis ticks mark tenths.</figcaption></figure>;
}

export function FunctionTable({rows, fine = false}: {rows: readonly FunctionComparison[]; fine?: boolean}) {
    return <table className="mx-auto border-collapse text-right text-base tabular-nums">
        <caption>{fine ? 'Nearby inputs and outputs (outputs rounded to six decimals)' : 'Sample function values (outputs rounded to four decimals)'}</caption>
        <thead><tr>{['x', 'f(x)', 'g(x)'].map(heading => <th className="border border-slate-300 px-4" key={heading}>{heading}</th>)}</tr></thead>
        <tbody>{rows.map((row, i) => <tr key={i}>{[decimal(row.x, 8), row.f === null ? 'undefined' : decimal(row.f, fine ? 6 : 4),
            decimal(row.g, fine ? 6 : 4)].map((s, j) => <td className="border border-slate-300 px-4" key={j}>{s}</td>)}</tr>)}</tbody>
    </table>;
}

export function Exhaustion({data}: {data: FunctionIntersectionProblem}) {
    const u = `x${shift(-data.horizontalShift)}`;
    switch (data.family) {
        case 'linear': return <p>The lines have different slopes, so they meet once.</p>;
        case 'quadratic': return <p>The horizontal line meets the parabola once on each side of its vertex.</p>;
        case 'touching-quadratic': return <p>The squared term is nonnegative and equals zero only at x = {data.horizontalShift}.
            The graphs touch there without crossing.</p>;
        case 'absolute': return <p>Each of the two sloping branches meets the horizontal line once.</p>;
        case 'rational': return <p>For x ≠ {data.horizontalShift}, equality reduces to ({u})² = {data.level}, giving one solution on each branch.
            The sign change across the pole x = {data.horizontalShift} gives no solution there.</p>;
        case 'exponential': return <p>The exponential is strictly increasing, so it reaches the given horizontal line only once.</p>;
        case 'logarithmic': return <p>The logarithm is strictly increasing for x &gt; {data.horizontalShift}, so it reaches the given horizontal line once.
            At x = {data.horizontalShift} its value is undefined.</p>;
    }
}
