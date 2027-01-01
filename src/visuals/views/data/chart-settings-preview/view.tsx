import {useState} from 'react';
import {createRoot} from 'react-dom/client';
import type {ChartSourceRangeProblem, SourceChartType} from '../../../../types/chart-source-range.ts';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isChartSourceRange} from '../../../../types/problem-guards/chart-source-range.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {SpreadsheetChart} from './chart.tsx';
import {chartAllowed, chartNames, interpretation, rangeFor, readSelection, type SourceSelection} from './selection.ts';
import {type ChartSettingsPreviewViewConfig, ChartSettingsPreviewViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'chart-settings-preview';
const cell = 'border border-slate-300 px-2 py-1';
const qa = {
    bar: 'Identify a height shown by one of the tallest bars and explain what that bar counts.',
    pie: 'Explain what share of the whole the first category represents.',
    line: 'Explain the change between the first and last dates.',
    histogram: 'Use intervals 5 cm wide and explain what the first bin counts.',
    box: 'Use the median of each half for quartiles. Explain what the line in the box and its two sides show.'
} satisfies Record<SourceChartType, string>;

function SourceSheet({data, selection}: {data: ChartSourceRangeProblem; selection?: SourceSelection}) {
    const marked = (column: 'A' | 'B', row: number): string =>
        selection && (column === 'B' || selection.labels) && selection.first <= row && row <= selection.last ? ' bg-emerald-100' : '';
    return <table aria-label="Source spreadsheet cells" className="w-full border-collapse text-left text-sm">
        <thead className="bg-slate-100">
            <tr><th className={cell}>Row</th><th className={cell}>A</th><th className={cell}>B</th></tr>
            <tr><th scope="row" className={cell}>1</th><th className={cell + marked('A', 1)}>{data.labelHeading}</th>
                <th className={cell + marked('B', 1)}>{data.valueHeading}</th></tr>
        </thead>
        <tbody>{data.rows.map(({label, value}, index) => {
            const row = index + 2;
            return <tr key={label}>
                <th scope="row" className={`${cell} bg-slate-50`}>{row}</th>
                <td className={cell + marked('A', row)} data-cell={`A${row}`}>{label}</td>
                <td className={cell + marked('B', row)} data-cell={`B${row}`}>{value}</td>
            </tr>;
        })}</tbody>
    </table>;
}

function Editor({data}: {data: ChartSourceRangeProblem}) {
    const [range, setRange] = useState('');
    const [selected, setSelected] = useState<SourceChartType | ''>('');
    const [binWidth, setBinWidth] = useState(5);
    const [message, showMessage] = useState('');
    const [preview, showPreview] = useState<{selection: SourceSelection; type: SourceChartType; binWidth: number}>();
    const run = () => {
        const selection = readSelection(range, data.rows);
        if (!selected || !selection || !chartAllowed(selection, selected)) {
            showPreview(undefined);
            showMessage('Choose a chart type and a valid range with enough rows. Include column A for dates or category labels.');
            return;
        }
        showMessage('');
        showPreview({selection, type: selected, binWidth});
    };
    const revise = (change: () => void) => {
        change();
        showPreview(undefined);
        showMessage('');
    };
    const field = 'block w-full rounded border border-slate-400 bg-white px-2 py-1 font-normal';
    return <div className="grid gap-4 md:grid-cols-[1fr_1.25fr]">
        <SourceSheet data={data} selection={preview?.selection} />
        <div className="space-y-2 rounded-lg border border-slate-300 bg-slate-50 p-3 text-sm">
            <label className="block font-semibold">Source range
                <input className={field} value={range} onChange={event => revise(() => setRange(event.target.value))} />
            </label>
            <label className="block font-semibold">Chart type
                <select className={field} value={selected} onChange={event => revise(() => setSelected(event.target.value as SourceChartType | ''))}>
                    <option value="">Choose a chart</option>
                    {Object.entries(chartNames).map(([id, name]) => <option key={id} value={id}>{name}</option>)}
                </select>
            </label>
            {selected === 'histogram' && <label className="block font-semibold">Bin width (cm)
                <select className={field} value={binWidth} onChange={event => revise(() => setBinWidth(Number(event.target.value)))}>
                    <option>2</option><option>5</option><option>10</option>
                </select>
            </label>}
            <button type="button" className="rounded bg-blue-800 px-3 py-1 font-semibold text-white" onClick={run}>Build preview</button>
            {message && <p role="status">{message}</p>}
            {preview && <SpreadsheetChart {...preview} />}
        </div>
    </div>;
}

export function ChartSettingsPreviewCore({payload, config}: {payload: ViewRenderPayload<typeof VIEW_ID>; config: ChartSettingsPreviewViewConfig}) {
    const {problem: {data}, seed, isSolutionView} = payload;
    const {chart} = config;
    if (!isChartSourceRange(data) || !chart) throw new ViewValidationError(VIEW_ID, 'Expected one source sheet and a selected chart profile.');
    const range = rangeFor(data.source, data.rows.length);
    const selected = readSelection(range, data.rows)!;
    return <ExerciseCard title={data.topic}>
        <p>Use the sheet to build a {chartNames[chart].toLowerCase()}. Enter its source range and select the chart type. {qa[chart]}</p>
        {isSolutionView ? <>
            <div className="grid gap-4 md:grid-cols-[1fr_1.25fr]">
                <SourceSheet data={data} selection={selected} />
                <div className="rounded-lg border border-slate-300 p-3 text-sm">
                    <p className="font-semibold">{chartNames[chart]} · {range}{chart === 'histogram' ? ' · 5 cm bins' : ''}</p>
                    <SpreadsheetChart type={chart} selection={selected} binWidth={5} />
                </div>
            </div>
            <WorkedAnswer><p>{interpretation(data, chart, 5)}</p></WorkedAnswer>
        </> : <Editor key={seed} data={data} />}
    </ExerciseCard>;
}

const View = withConfig(ChartSettingsPreviewViewSchema, ChartSettingsPreviewCore);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload} />);
};
