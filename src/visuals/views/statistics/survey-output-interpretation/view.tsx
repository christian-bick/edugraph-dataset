import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isSurveyOutputProblem} from '../../../../types/problem-guards/survey-output.ts';
import {surveyOutputCounts, surveyOutputTopics} from '../../../../types/survey-output.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {SurveyBars, SurveyCountTable, SurveySheet} from '../survey-output-displays.tsx';
import {type SurveyOutputInterpretationViewConfig, SurveyOutputInterpretationViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'survey-output-interpretation';
type Payload = ViewRenderPayload<typeof VIEW_ID>;

export function SurveyOutputInterpretationCore({payload, config}: {payload: Payload; config: SurveyOutputInterpretationViewConfig}) {
    const {problem: {data}, isSolutionView} = payload;
    if (!isSurveyOutputProblem(data) || !config.output) {
        throw new ViewValidationError(VIEW_ID, 'Expected filtered survey records and a resolved output format.');
    }
    const {topic, comparison} = data;
    const {population, groupName, groups, variable, categories} = surveyOutputTopics[topic];
    const rows = data.records.filter(row => row.group === comparison.group);
    const counts = surveyOutputCounts(rows);
    const category = categories[comparison.category];
    const group = groups[comparison.group];
    const hits = counts[comparison.category];
    const [numerator, denominator] = comparison.minimumShare;
    const supports = hits * denominator >= rows.length * numerator;
    return <main className="w-[720px] max-w-full space-y-3 rounded-lg border border-slate-200 bg-white p-5 text-lg text-slate-900">
        <h1 className="text-2xl font-semibold">Check the survey claim</h1>
        <p>Source: {population}. Recorded variable: {variable}.</p>
        <section className="space-y-2 rounded-md border border-slate-300 bg-slate-50 p-3" aria-label={config.output === 'sheet' ? 'Filtered spreadsheet' : 'Statistical chart output'}>
            {config.output === 'sheet'
                ? <>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                        <h2 className="font-semibold">Filtered spreadsheet</h2>
                        <span className="rounded border border-slate-300 bg-white px-2 py-1">Filter · {groupName}: {group}</span>
                    </div>
                    <div className="grid gap-3 sm:grid-cols-[1.4fr_1fr]"><SurveySheet topic={topic} rows={rows} />
                        <div className="space-y-1"><h3 className="text-sm font-semibold">Grouped output</h3>
                            <SurveyCountTable categories={categories} counts={counts} />
                        </div>
                    </div>
                </>
                : <div className="grid gap-3 sm:grid-cols-[11rem_1fr]">
                    <aside className="rounded border border-slate-300 bg-white p-2 text-sm">
                        <h2 className="mb-2 font-semibold">Chart settings</h2>
                        <dl className="grid gap-2">
                            {[
                                ['Variable', variable],
                                [`Filter · ${groupName}`, group],
                                ['Chart type', 'Bar chart'],
                                ['Summary', 'Count per category']
                            ].map(([label, value]) => <div key={label}>
                                <dt className="text-xs font-medium text-slate-600">{label}</dt>
                                <dd className="rounded border border-slate-300 bg-slate-50 px-1.5 py-0.5">{value}</dd>
                            </div>)}
                        </dl>
                    </aside>
                    <SurveyBars categories={categories} counts={counts} maximum={rows.length}
                        selected={isSolutionView ? comparison.category : undefined} />
                </div>}
        </section>
        <p>Claim: At least {numerator}/{denominator} of the responses in the filtered group are “{category}.”</p>
        {isSolutionView ? <section className="space-y-2 rounded-lg border border-emerald-300 bg-emerald-50 p-3" data-role="survey-decision">
            <h2 className="font-semibold">{supports ? 'The output supports the claim.' : 'The output refutes the claim.'}</h2>
            <p>{config.output === 'sheet' ? `Rows ${rows.filter(row => row.category === comparison.category).map(row => row.id + 1).join(', ')} give `
                : `The “${category}” bar gives `}{hits} {hits === 1 ? 'response' : 'responses'} for that category. All categories in {group} total {counts.join(' + ')} = {rows.length} responses.</p>
            <p>The share is {hits}/{rows.length}. Since {hits} × {denominator} {supports ? '≥' : '<'} {rows.length} × {numerator},
                that share is {supports ? 'at least' : 'less than'} {numerator}/{denominator} for this sample group.</p>
        </section> : <p>Does the output support the claim? Use the filtered rows or the plotted categories to cite the count and denominator for the group.</p>}
    </main>;
}

const View = withConfig(SurveyOutputInterpretationViewSchema, SurveyOutputInterpretationCore);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: Payload) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload} />);
};
