import type {BivariateCategoricalDataProblem} from '../../../types/functions-and-bivariate-statistics.ts';
import type {TwoWayTableCell} from './two-way-table-focus.ts';

export function PairedSubjectRecords({data}: {data: BivariateCategoricalDataProblem}) {
    return <ol className="grid grid-cols-4 gap-1.5" aria-label="Individual subjects">
        {data.subjects.map(([row, column], index) => <li className="rounded border border-slate-200 bg-slate-50 p-1.5 text-sm" key={index}>
            <span className="mr-1.5 font-semibold">{index + 1}.</span> {data.row.levels[row]} · {data.column.levels[column]}
        </li>)}
    </ol>;
}

export function TwoWayTable({data, artwork = 'filled', highlight, showRelativeFrequencies = data.measure === 'relative'}: {
    data: BivariateCategoricalDataProblem;
    artwork?: 'filled' | 'blank';
    highlight?: TwoWayTableCell;
    showRelativeFrequencies?: boolean;
}) {
    const values = [...data.counts.map((row, index) => [...row, data.rowTotals[index]!]), [...data.columnTotals, data.total]];
    return <table className="border-collapse bg-white text-center">
        <caption className="mb-1 text-left font-semibold">{data.row.name} and {data.column.name}</caption>
        <thead className="bg-slate-100"><tr>
            <th className="border border-slate-300 px-3 py-1" scope="col">{data.row.name}</th>
            {[...data.column.levels, 'Total'].map(label => <th className="border border-slate-300 px-3 py-1" scope="col" key={label}>{label}</th>)}
        </tr></thead>
        <tbody>{values.map((row, index) => <tr key={index}>
            <th className="border border-slate-300 bg-slate-100 px-3 py-1" scope="row">{data.row.levels[index] ?? 'Total'}</th>
            {row.map((count, column) => <td className={highlight && index === highlight[0] && (column === highlight[1] || column === 2)
                ? 'border border-indigo-400 bg-indigo-50 px-3 py-1 font-semibold' : 'border border-slate-300 px-3 py-1'} key={column}>
                {artwork === 'blank' ? '____' : showRelativeFrequencies ? index === 2 && column === 2 ? '1' : `${count}/${data.total}` : count}
            </td>)}
        </tr>)}</tbody>
    </table>;
}
