import type {ExactMatrix, IntegerMatrix} from '../../../types/square-matrix-problems.ts';
import {exactNumericValue} from './numerical-power-expression-format.tsx';

export function ExactMatrixDisplay({entries, label}: {entries: ExactMatrix | IntegerMatrix; label: string}) {
    return <span className="relative mx-1 inline-block border-x-2 border-current px-1 align-middle font-serif">
        <span aria-hidden="true" className="absolute inset-y-0 left-0 w-1 border-y-2 border-current"/>
        <span aria-hidden="true" className="absolute inset-y-0 right-0 w-1 border-y-2 border-current"/>
        <span role="table" className="inline-grid text-center tabular-nums" aria-label={label}
            style={{gridTemplateColumns: `repeat(${entries[0]!.length}, max-content)`}}>{entries.map((row, i) =>
            <span key={i} role="row" className="contents">{row.map((v, j) => <span key={j} role="cell" className="px-2 py-0.5">
                {(typeof v === 'number' ? String(v) : exactNumericValue(v)).replace('-', '−')}
            </span>)}</span>)}</span>
    </span>;
}
