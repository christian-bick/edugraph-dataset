import {useState} from 'react';
import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isSurveyOutputProblem} from '../../../../types/problem-guards/survey-output.ts';
import {type SurveyOutputProblem, surveyOutputCounts, surveyOutputTopics} from '../../../../types/survey-output.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {SurveyBars, SurveySheet} from '../survey-output-displays.tsx';
import {SurveyLinkedTableChartViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'survey-linked-table-chart';
type Payload = ViewRenderPayload<typeof VIEW_ID>;
const cell = 'border border-slate-300 px-2 py-1.5';

function LinkedWorkspace({data, answer}: {data: SurveyOutputProblem; answer: boolean}) {
    const {categories, variable} = surveyOutputTopics[data.topic];
    const end = data.records.length + 1;
    const expected = surveyOutputCounts(data.records);
    const [column, setColumn] = useState('');
    const [entries, setEntries] = useState(['', '', '']);
    const [status, setStatus] = useState('');
    const selected = answer ? 'C' : column;
    const linked = selected === 'C';
    const plotted = answer ? expected : entries.map(value => Number(value));
    const valid = entries.every((value, index) => value !== '' && Number(value) === expected[index]);
    function updateCount(index: number, value: string) {
        const input = /^(0|[1-9]\d?)$/.test(value) && Number(value) <= data.records.length ? value : '';
        setEntries(previous => previous.map((entry, i) => i === index ? input : entry));
        setStatus('');
    }
    return <section className="min-w-0 space-y-3" data-role="linked-workspace">
        <label className="block text-sm font-semibold">Value cells
            <select className={`ml-2 rounded border px-2 py-1 ${answer ? 'border-emerald-500 bg-emerald-50 text-emerald-900' : 'border-slate-300 bg-white'}`} value={selected} disabled={answer} onChange={event => {
                setColumn(event.target.value);
                setStatus('');
            }}>
                <option value="">Select a source range</option>
                {['A', 'B', 'C'].map(letter => <option key={letter} value={letter}>{letter}2:{letter}{end}</option>)}
            </select>
        </label>
        {selected && !linked && <p className="text-sm" role="status">That range does not contain the recorded {variable.toLowerCase()} values.</p>}
        <table className="w-full border-collapse text-sm" data-role="grouped-source">
            <thead className="bg-slate-100"><tr><th className={cell}>Row</th><th className={cell}>D · Category</th><th className={cell}>E · Count</th></tr></thead>
            <tbody>{categories.map((category, index) => <tr key={category}>
                <th scope="row" className={cell}>{index + 2}</th><td className={cell}>{category}</td>
                <td className={cell + (answer ? ' bg-emerald-50 font-semibold text-emerald-900' : '')}>{answer ? expected[index] : <input aria-label={category + ' count'} inputMode="numeric"
                    className="w-16 rounded border border-slate-300 px-2 py-1 disabled:bg-slate-100"
                    disabled={!linked} value={entries[index]} onChange={event => updateCount(index, event.target.value)} />}</td>
            </tr>)}</tbody>
        </table>
        {linked && (answer || entries.some(value => value !== '')) && <div>
            <p className="pb-1 text-sm font-semibold">Chart linked to D2:E4</p>
            <SurveyBars categories={categories} counts={plotted} maximum={data.records.length} />
        </div>}
        {answer ? <p className="rounded border border-emerald-300 bg-emerald-50 p-2 text-sm text-emerald-900" data-role="linked-explanation">Count each category in C2:C{end}. For example,
            {' '}<code>=COUNTIF($C$2:$C${end},D2)</code> in E2 and fill down to E4. These counts total {data.records.length},
            and the bars use the category labels and counts from D2:E4.</p>
            : <button type="button" className="rounded bg-slate-800 px-3 py-1.5 text-sm font-semibold text-white disabled:bg-slate-400"
                disabled={!linked} onClick={() => setStatus(valid ? 'All grouped counts match the source cells.' : 'Recheck each category count against the source cells.')}>
                Check grouped counts
            </button>}
        {status && <p className="text-sm" role="status">{status}</p>}
    </section>;
}

export function SurveyLinkedTableChartCore({payload}: {payload: Payload}) {
    const {problem: {data}, isSolutionView, seed} = payload;
    if (!isSurveyOutputProblem(data)) throw new ViewValidationError(VIEW_ID, 'Expected exact individual survey records with grouped responses.');
    const {population, variable} = surveyOutputTopics[data.topic];
    return <main className="w-[810px] max-w-full space-y-3 rounded-lg border border-slate-200 bg-white p-5 text-lg text-slate-900">
        <h1 className="text-2xl font-semibold">Build a linked survey chart</h1>
        <p>Source: {population}.</p>
        {!isSolutionView && <p>Select the spreadsheet cells containing “{variable}.” Enter the grouped counts and draw the chart linked to those counts.</p>}
        <div className="grid gap-4 sm:grid-cols-[1.1fr_1fr]">
            <SurveySheet topic={data.topic} rows={data.records} />
            <LinkedWorkspace key={seed + '/' + isSolutionView} data={data} answer={isSolutionView} />
        </div>
    </main>;
}

const View = withConfig(SurveyLinkedTableChartViewSchema, SurveyLinkedTableChartCore);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: Payload) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload} />);
};
