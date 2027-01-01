import {useState} from 'react';
import type {FunctionPoint} from '../../../types/functions-and-bivariate-statistics.ts';
import {type FunctionRecordColumns, FunctionRecordsTable, MAX_RECORD_OUTPUT, RecordPlot} from './function-record-presentation.tsx';

type Column = keyof FunctionRecordColumns;
type ChosenColumn = Column | '';
type Axes = readonly [Column, Column];
interface PlotSubmission {
    axes: Axes;
    points: readonly FunctionPoint[];
}

const chartColumns: readonly Column[] = ['input', 'output'];
const placeholderColumns = {input: 'Horizontal axis', output: 'Vertical axis'};
const coordinate = (point: FunctionPoint, column: Column) => column === 'input' ? point.x : point.y;

export function FunctionRecordGraphingPanel({rows, columns, blankRows, givenPoints = [], solution}: {
    rows: readonly FunctionPoint[];
    columns: FunctionRecordColumns;
    blankRows: readonly number[];
    givenPoints?: readonly FunctionPoint[];
    solution: boolean;
}) {
    const [values, setValues] = useState(() => rows.map(({y}, index) => !solution && blankRows.includes(index) ? '' : String(y)));
    const [horizontal, setHorizontal] = useState<ChosenColumn>(solution ? 'input' : '');
    const [vertical, setVertical] = useState<ChosenColumn>(solution ? 'output' : '');
    const [submission, setSubmission] = useState<PlotSubmission | null>(
        solution ? {axes: ['input', 'output'], points: rows} : null
    );
    const complete = values.every(value => value !== '' && Number.isInteger(Number(value))
        && Number(value) >= 0 && Number(value) <= MAX_RECORD_OUTPUT);
    const ready = complete && Boolean(horizontal) && Boolean(vertical) && horizontal !== vertical;
    // The transfer chart keeps the source coordinates readable while the entered column mapping controls the added points.
    const hasSourcePlot = givenPoints.length !== 0;
    const plotted = submission?.points.filter(({x, y}) => !givenPoints.some(given => given.x === x && given.y === y)) ?? [];
    const axes = hasSourcePlot ? columns : submission
        ? {input: columns[submission.axes[0]], output: columns[submission.axes[1]]}
        : placeholderColumns;
    const switched = submission?.axes[0] === 'output';

    return <form className="space-y-3 rounded-lg border border-slate-300 bg-slate-50 p-3" onSubmit={event => {
        event.preventDefault();
        if (!ready || !horizontal || !vertical) return;
        const points = rows.map(({x}, index) => {
            const record = {x, y: Number(values[index])};
            return {x: coordinate(record, horizontal), y: coordinate(record, vertical)};
        });
        setSubmission({axes: [horizontal, vertical], points});
    }}>
        <h2 className="text-base font-semibold">Graphing panel</h2>
        <div className="grid items-start gap-3 sm:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
            <div className="space-y-3">
                <FunctionRecordsTable rows={rows} columns={columns} outputCell={({x, y}, index) =>
                    blankRows.includes(index)
                        ? <input aria-label={`Output for input ${x}`} type="number" min="0" max={MAX_RECORD_OUTPUT} step="1"
                            value={values[index]} className="w-16 rounded border border-slate-400 px-1 text-center"
                            onChange={event => {
                                const value = event.currentTarget.value;
                                setValues(previous => previous.map((entry, rowIndex) => rowIndex === index ? value : entry));
                            }} />
                        : y} />
                <div className="grid gap-2 text-sm">
                    <label className="font-medium">Horizontal axis column
                        <select value={horizontal} onChange={event => setHorizontal(event.currentTarget.value as ChosenColumn)}
                            className="mt-0.5 block w-full rounded border border-slate-400 bg-white px-2 py-1">
                            <option value="">Choose a column</option>
                            {chartColumns.map(column => <option key={column} value={column}>{columns[column]}</option>)}
                        </select>
                    </label>
                    <label className="font-medium">Vertical axis column
                        <select value={vertical} onChange={event => setVertical(event.currentTarget.value as ChosenColumn)}
                            className="mt-0.5 block w-full rounded border border-slate-400 bg-white px-2 py-1">
                            <option value="">Choose a column</option>
                            {chartColumns.map(column => <option key={column} value={column}>{columns[column]}</option>)}
                        </select>
                    </label>
                </div>
                <button type="submit" disabled={!ready} className="rounded bg-indigo-700 px-3 py-1.5 font-semibold text-white disabled:bg-slate-500">
                    Plot table rows
                </button>
            </div>
            <div>
                <RecordPlot columns={axes} given={givenPoints} plotted={plotted} horizontalMax={switched ? MAX_RECORD_OUTPUT : 6}
                    verticalMax={switched && !hasSourcePlot ? 6 : MAX_RECORD_OUTPUT} />
                {hasSourcePlot && plotted.length > 0 && <p className="mt-1 text-sm text-slate-700">Blue points were given. Green points were plotted from the table.</p>}
            </div>
        </div>
    </form>;
}
