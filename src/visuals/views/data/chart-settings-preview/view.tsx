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

export function ChartSettingsPreviewCore({payload, config}: {payload: ViewRenderPayload<typeof VIEW_ID>; config: ChartSettingsPreviewViewConfig}) {
    const {problem: {data}, isSolutionView} = payload;
    const {chart} = config;
    if (!isChartSourceRange(data) || !chart) throw new ViewValidationError(VIEW_ID, 'Expected one source sheet and a selected chart profile.');
    const range = rangeFor(data.source, data.rows.length);
    const selected = readSelection(range, data.rows);
    if (!selected || !chartAllowed(selected, chart)) {
        throw new ViewValidationError(VIEW_ID, 'Expected a source range valid for the selected chart.');
    }
    return <ExerciseCard title={data.topic}>
        <p>Use the sheet to build a {chartNames[chart].toLowerCase()}. Record the source range and chart settings you would use. {qa[chart]}</p>
        <div className="grid gap-4 md:grid-cols-[1fr_1.25fr]">
            <SourceSheet data={data} selection={isSolutionView ? selected : undefined} />
            <section className="space-y-2 rounded-lg border border-slate-300 bg-slate-50 p-3 text-sm">
                <dl className="flex flex-wrap gap-3">
                    <div><dt className="font-semibold">Source range</dt>
                        <dd className="min-w-20 rounded border border-slate-400 bg-white px-2 py-1">{isSolutionView ? range : '—'}</dd>
                    </div>
                    <div><dt className="font-semibold">Chart type</dt>
                        <dd className="min-w-20 rounded border border-slate-400 bg-white px-2 py-1">{isSolutionView ? chartNames[chart] : '—'}</dd>
                    </div>
                    {chart === 'histogram' && <div><dt className="font-semibold">Bin width</dt>
                        <dd className="min-w-20 rounded border border-slate-400 bg-white px-2 py-1">{isSolutionView ? '5 cm' : '—'}</dd>
                    </div>}
                </dl>
                {isSolutionView && <SpreadsheetChart type={chart} selection={selected} binWidth={5} />}
            </section>
        </div>
        {isSolutionView && <WorkedAnswer><p>{interpretation(data, chart, 5)}</p></WorkedAnswer>}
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
