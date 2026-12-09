import type {ReactNode} from 'react';
import type {KeyedMatrix, Matrix} from '../../../types/matrix-problems.ts';

export function MatrixDisplay({entries, label}: {entries: Matrix<ReactNode>; label: string}) {
    return <span className="relative inline-flex border-x-2 border-slate-800 px-2 py-1 align-middle">
        {['top-0 left-0', 'top-0 right-0', 'bottom-0 left-0', 'bottom-0 right-0'].map(pos =>
            <span key={pos} className={`absolute w-2 border-t-2 border-slate-800 ${pos}`}/>)}
        <span role="table" aria-label={label} className="table text-center font-serif text-xl tabular-nums">
            {entries.map((row, i) => <span role="row" className="table-row" key={i}>{row.map((v, j) =>
                <span role="cell" className="table-cell whitespace-nowrap px-2 py-0.5" key={j}>{v}</span>)}</span>)}
        </span>
    </span>;
}
export function KeyedMatrixDisplay({matrix, label}: {matrix: KeyedMatrix; label: string}) {
    return <div className="flex flex-wrap items-center gap-x-6 gap-y-1">
        <MatrixDisplay entries={matrix.entries} label={label}/>
        <p className="text-sm">Row order · {matrix.rows.join(', ')}<br/>Column order · {matrix.columns.join(', ')}</p>
    </div>;
}
export const signedOperand = (n: number) => n < 0 ? `(${n})` : String(n);
