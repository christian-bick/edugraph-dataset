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
    const {categories} = surveyOutputTopics[data.topic];
    const end = data.records.length + 1;
    const expected = surveyOutputCounts(data.records);
    return <section className="min-w-0 space-y-3" data-role="linked-workspace">
        <p className="text-sm font-semibold">Value cells <span className={`ml-2 inline-block min-w-24 rounded border px-2 py-1 ${answer
            ? 'border-emerald-500 bg-emerald-50 text-emerald-900' : 'border-slate-300 bg-white'}`}>
            {answer ? `C2:C${end}` : '—'}
        </span></p>
        <table className="w-full border-collapse text-sm" data-role="grouped-source">
            <thead className="bg-slate-100"><tr><th className={cell}>Row</th><th className={cell}>D · Category</th><th className={cell}>E · Count</th></tr></thead>
            <tbody>{categories.map((category, index) => <tr key={category}>
                <th scope="row" className={cell}>{index + 2}</th><td className={cell}>{category}</td>
                <td className={cell + (answer ? ' bg-emerald-50 font-semibold text-emerald-900' : '')}>{answer && expected[index]}</td>
            </tr>)}</tbody>
        </table>
        {answer && <div>
            <p className="pb-1 text-sm font-semibold">Chart linked to D2:E4</p>
            <SurveyBars categories={categories} counts={expected} maximum={data.records.length} />
        </div>}
        {answer && <p className="rounded border border-emerald-300 bg-emerald-50 p-2 text-sm text-emerald-900" data-role="linked-explanation">Count each category in C2:C{end}. For example,
            {' '}<code>=COUNTIF($C$2:$C${end},D2)</code> in E2 and fill down to E4. These counts total {data.records.length},
            and the bars use the category labels and counts from D2:E4.</p>}
    </section>;
}

export function SurveyLinkedTableChartCore({payload}: {payload: Payload}) {
    const {problem: {data}, isSolutionView} = payload;
    if (!isSurveyOutputProblem(data)) throw new ViewValidationError(VIEW_ID, 'Expected exact individual survey records with grouped responses.');
    const {population, variable} = surveyOutputTopics[data.topic];
    return <main className="w-[810px] max-w-full space-y-3 rounded-lg border border-slate-200 bg-white p-5 text-lg text-slate-900">
        <h1 className="text-2xl font-semibold">Build a linked survey chart</h1>
        <p>Source: {population}.</p>
        {!isSolutionView && <p>Write the range of cells containing “{variable}.” Fill in the grouped counts and draw a bar chart using that table.</p>}
        <div className="grid gap-4 sm:grid-cols-[1.1fr_1fr]">
            <SurveySheet topic={data.topic} rows={data.records} />
            <LinkedWorkspace data={data} answer={isSolutionView} />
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
