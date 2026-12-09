import type {FunctionPoint} from '../../../types/functions-and-bivariate-statistics.ts';
import {isTransformedFunctionProblem} from '../../../types/problem-guards/transformed-function.ts';
import type {FunctionChange, FunctionChangeCase, TransformationTrace, TransformedFunctionProblem} from '../../../types/transformed-function-problems.ts';
import {validateProblemData, ViewValidationError} from '../../helpers/validation.ts';
import {SquareCoordinateGrid} from './square-coordinate-grid.tsx';

export function validateTransformation(id: string, data: unknown): asserts data is TransformedFunctionProblem {
    validateProblemData(id, data, ['kind', 'shape', 'coefficient', 'form', 'source', 'selected', 'investigation', 'extent']);
    if (!isTransformedFunctionProblem(data)) throw new ViewValidationError(id, 'Expected valid source and transformed graph traces with signed cases.');
}
const signed = (k: number) => k < 0 ? ` − ${-k}` : ` + ${k}`;
export const point = ({x, y}: FunctionPoint) => `(${x}, ${y})`;
export const domain = (trace: TransformationTrace) => `${trace.closed[0] ? '[' : '('}${trace.domain[0]}, ${trace.domain[1]}${trace.closed[1] ? ']' : ')'}`;
export function baseRule(d: TransformedFunctionProblem): string {
    const arg = `x${signed(-d.source.vertex.x)}`;
    const coefficient = d.coefficient === 1 ? '' : d.coefficient === -1 ? '−' : d.coefficient < 0 ? '−½' : '½';
    return coefficient + (d.shape === 'absolute' ? `|${arg}|` : `(${arg})²`) + signed(d.source.vertex.y);
}
export function changedRule(form: FunctionChange, k?: number): string {
    switch (form) {
        case 'add-output': return k === undefined ? 'f(x) + k' : `f(x)${signed(k)}`;
        case 'scale-output': return k === undefined ? 'k · f(x)' : `${k} · f(x)`;
        case 'scale-input': return k === undefined ? 'f(kx)' : `f(${k}x)`;
        case 'add-input': return k === undefined ? 'f(x + k)' : `f(x${signed(k)})`;
    }
}
export function motion(form: FunctionChange, {k, coordinateMap: m}: FunctionChangeCase): string {
    const distance = `${Math.abs(k)} ${Math.abs(k) === 1 ? 'unit' : 'units'}`;
    switch (form) {
        case 'add-output': return `Move each point ${distance} ${k > 0 ? 'up' : 'down'}. Its x-coordinate stays fixed.`;
        case 'add-input': return `Move each point ${distance} ${k > 0 ? 'left' : 'right'}. Its height stays fixed.`;
        case 'scale-output': return `Multiply every y-coordinate by ${m.yScale} and keep x fixed.`
            + (k < 0 ? ' The negative sign reflects the graph across the x-axis.' : '');
        case 'scale-input': return `Multiply every x-coordinate by 1/k = ${m.xScale} and keep y fixed.`
            + (k < 0 ? ' The negative sign reflects the graph across the y-axis.' : '');
    }
}
export function parameterWork(form: FunctionChange, p: FunctionPoint, q: FunctionPoint): string {
    const operand = (v: number) => v < 0 ? `(${v})` : String(v);
    switch (form) {
        case 'add-output': return `k = y′ − y = ${q.y} − ${operand(p.y)}`;
        case 'scale-output': return `k = y′ / y = ${q.y} / ${operand(p.y)}`;
        case 'scale-input': return `k = x / x′ = ${p.x} / ${operand(q.x)}`;
        case 'add-input': return `k = x − x′ = ${p.x} − ${operand(q.x)}`;
    }
}
const colors = ['#1e40af', '#9d174d', '#047857'];
const marks = ['P', 'Q', 'R'];
export function TransformationGraph({data, images}: {data: TransformedFunctionProblem; images: readonly {trace: TransformationTrace; label: string}[]}) {
    const series = [{trace: data.source, label: 'Source f'}, ...images];
    return <figure><SquareCoordinateGrid extent={data.extent}>{({x, y}) => <>
        {Array.from({length: 2 * data.extent}, (_, i) => i - data.extent + 0.5).map(t => <g key={t} stroke="#e2e8f0" strokeWidth="0.6">
            <line x1={x(t)} x2={x(t)} y1={y(data.extent)} y2={y(-data.extent)}/>
            <line y1={y(t)} y2={y(t)} x1={x(data.extent)} x2={x(-data.extent)}/></g>)}
        {series.map(({trace, label}, i) => <g key={i} data-role="graph-trace" aria-label={label}>
            <polyline fill="none" stroke={colors[i]} strokeWidth="2.7" strokeDasharray={i === 0 ? undefined : i === 1 ? '8 4' : '3 3'}
                points={trace.points.map(p => `${x(p.x).toFixed(2)},${y(p.y).toFixed(2)}`).join(' ')}/>
            {[trace.points[0]!, trace.points.at(-1)!].map((p, j) => <circle key={j} cx={x(p.x)} cy={y(p.y)} r="3.1"
                fill={trace.closed[j] ? colors[i] : 'white'} stroke={colors[i]} strokeWidth="1.7"/>)}
            <circle cx={x(trace.vertex.x)} cy={y(trace.vertex.y)} r="3.3" fill={colors[i]}/>
            <text x={x(trace.vertex.x) + 5} y={y(trace.vertex.y) + (i === 1 ? 14 : -6)} fontSize="13" fontWeight="bold"
                fill={colors[i]} stroke="white" strokeWidth="3" paintOrder="stroke">{marks[i]}</text>
        </g>)}
    </>}</SquareCoordinateGrid><figcaption className="flex flex-wrap justify-center gap-x-4 text-sm">
        {series.map(({label}, i) => <span key={i} style={{color: colors[i]}}>{label} · vertex {marks[i]} ({['solid', 'dashed', 'dotted'][i]})</span>)}
    </figcaption></figure>;
}
