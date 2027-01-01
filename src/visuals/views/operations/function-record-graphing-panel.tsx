import type {FunctionPoint} from '../../../types/functions-and-bivariate-statistics.ts';
import {type FunctionRecordColumns, FunctionRecordsTable, RecordPlot} from './function-record-presentation.tsx';

const placeholderColumns = {input: 'Horizontal axis', output: 'Vertical axis'};
const fieldClass = 'mt-0.5 min-h-8 rounded border border-slate-400 bg-white px-2 py-1';

export function FunctionRecordGraphingPanel({rows, columns, blankRows, givenPoints = [], solution}: {
    rows: readonly FunctionPoint[];
    columns: FunctionRecordColumns;
    blankRows: readonly number[];
    givenPoints?: readonly FunctionPoint[];
    solution: boolean;
}) {
    const hasSourcePlot = givenPoints.length !== 0;
    const plotted = solution ? rows.filter(({x, y}) => !givenPoints.some(given => given.x === x && given.y === y)) : [];
    const axes = hasSourcePlot || solution ? columns : placeholderColumns;

    return <section className="space-y-3 rounded-lg border border-slate-300 bg-slate-50 p-3">
        <h2 className="text-base font-semibold">Graphing panel</h2>
        <div className="grid items-start gap-3 sm:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
            <div className="space-y-3">
                <FunctionRecordsTable rows={rows} columns={columns} outputCell={({x, y}, index) =>
                    !solution && blankRows.includes(index)
                        ? <span className="inline-block w-10 border-b border-slate-400" aria-label={`Blank output for input ${x}`}>&nbsp;</span>
                        : y} />
                <dl className="grid gap-2 text-sm">
                    <div>
                        <dt className="font-medium">Horizontal axis column</dt>
                        <dd className={fieldClass}>{solution ? columns.input : 'Choose a column'}</dd>
                    </div>
                    <div>
                        <dt className="font-medium">Vertical axis column</dt>
                        <dd className={fieldClass}>{solution ? columns.output : 'Choose a column'}</dd>
                    </div>
                </dl>
            </div>
            <div>
                <RecordPlot columns={axes} given={givenPoints} plotted={plotted} />
                {hasSourcePlot && plotted.length > 0 && <p className="mt-1 text-sm text-slate-700">Blue points were given. Green points were plotted from the table.</p>}
            </div>
        </div>
    </section>;
}
