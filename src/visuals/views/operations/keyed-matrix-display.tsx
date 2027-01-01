import type {ExactMatrix, IntegerMatrix} from '../../../types/square-matrix-problems.ts';
import {exactNumericValue} from './numerical-power-expression-format.tsx';

export function KeyedMatrix({entries, rows, columns, label, focus}: {entries: ExactMatrix | IntegerMatrix; rows: readonly string[];
    columns: readonly string[]; label: string; focus?: readonly [number, number]}) {
    return <figure className="min-w-0 overflow-x-auto rounded-lg border border-slate-200 bg-white px-3 py-2">
        <figcaption className="mb-1 font-semibold text-slate-800">{label}</figcaption>
        <table className="w-full border-separate border-spacing-0 text-center text-sm tabular-nums">
            <thead><tr><td className="border-b border-slate-300" />{columns.map(column =>
                <th scope="col" className="border-b border-slate-300 px-2 py-1 font-medium text-slate-600" key={column}>{column}</th>)}</tr></thead>
            <tbody>{entries.map((row, i) => <tr key={rows[i]}>
                <th scope="row" className="border-r border-slate-300 py-1 pr-2 text-left font-medium text-slate-600">{rows[i]}</th>
                {row.map((entry, j) => {
                    const selected = focus?.[0] === i && focus?.[1] === j;
                    return <td className={selected ? 'bg-sky-100 px-2 py-1 font-bold text-sky-900' : 'px-2 py-1'}
                        key={columns[j]} data-focus={selected || undefined}>{typeof entry === 'number' ? entry : exactNumericValue(entry).replace('-', '−')}</td>;
                })}
            </tr>)}</tbody>
        </table>
    </figure>;
}
