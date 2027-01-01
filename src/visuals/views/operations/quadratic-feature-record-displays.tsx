import type {FunctionPoint} from '../../../types/functions-and-bivariate-statistics.ts';
import {type QuadraticFeatureRecordsProblem, quadraticFeatureRow} from '../../../types/quadratic-feature-records.ts';
import {CoordinatePlot} from '../quantitative-display.tsx';

export const signed = (number: number): string => String(number).replace('-', '−');
const shiftedX = (zero: number): string => zero === 0 ? 'x' : `(x ${zero > 0 ? '−' : '+'} ${Math.abs(zero)})`;
const coefficient = (a: number): string => a === 1 ? '' : a === -1 ? '−' : signed(a);

export function quadraticVertexFormula(data: QuadraticFeatureRecordsProblem): string {
    return `f(x) = ${coefficient(data.scale)}${shiftedX(data.vertex.x)}² ${data.vertex.y < 0 ? '−' : '+'} ${Math.abs(data.vertex.y)}`;
}

export function quadraticFactoredFormula(data: QuadraticFeatureRecordsProblem): string {
    return `f(x) = ${coefficient(data.scale)}${data.zeros.map(shiftedX).join('')}`;
}

export function QuadraticFeatureGraph({data, marks, labelPoints}: {
    data: QuadraticFeatureRecordsProblem; marks: readonly FunctionPoint[]; labelPoints?: boolean;
}) {
    const {x: h, y: k} = data.vertex;
    const start = quadraticFeatureRow(data, h - 3);
    const end = quadraticFeatureRow(data, h + 3);
    // The control points share the vertex height, so both Bézier halves trace the exact parabola.
    const risesRight = data.scale > 0;
    const rising = 'increasing', falling = 'decreasing';
    return <CoordinatePlot scalePoints={[start, data.vertex, end]} segments={[
        {start, end: data.vertex, control: {x: h - 1.5, y: k}, direction: risesRight ? falling : rising, form: 'curved'},
        {start: data.vertex, end, control: {x: h + 1.5, y: k}, direction: risesRight ? rising : falling, form: 'curved'}
    ]}
        markedEndpoints={marks} labeledPoints={labelPoints ? marks : undefined} includeMarkedTicks={labelPoints}
        xLabel="Input x" yLabel="Output f(x)" />;
}

export function QuadraticFeatureTable({data, describe}: {
    data: QuadraticFeatureRecordsProblem; describe?: (x: number) => string | undefined;
}) {
    const rows = Array.from({length: 5}, (_, index) => quadraticFeatureRow(data, data.vertex.x + index - 2));
    return <table className="w-full border-collapse text-center text-base" data-role="quadratic-records">
        <thead className="bg-slate-100"><tr>
            <th scope="col" className="border border-slate-300 px-2 py-1.5">x</th>
            <th scope="col" className="border border-slate-300 px-2 py-1.5">f(x)</th>
            {describe && <th scope="col" className="border border-slate-300 px-2 py-1.5">Observation</th>}
        </tr></thead>
        <tbody>{rows.map(({x, y}) => {
            const mark = describe?.(x);
            return <tr key={x} className={mark ? 'bg-amber-50' : undefined} data-record-mark={mark}>
                <th scope="row" className="border border-slate-300 px-2 py-1.5">{signed(x)}</th>
                <td className="border border-slate-300 px-2 py-1.5">{signed(y)}</td>
                {describe && <td className="border border-slate-300 px-2 py-1.5">{mark}</td>}
            </tr>;
        })}</tbody>
    </table>;
}
