import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {baseRule, changedRule, domain, point, TransformationGraph, validateTransformation} from '../transformed-function-rendering.tsx';
import {FunctionTransformCaseInvestigationViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const id = 'function-transform-case-investigation';
export function FunctionTransformCaseInvestigationCore({payload}: {payload: ViewRenderPayload<typeof id>}) {
    const {data} = payload.problem;
    validateTransformation(id, data);
    const {source, form, investigation} = data;
    const pattern = {'add-output': 'Adding k after evaluating f shifts every height by k and preserves the inputs.',
        'scale-output': 'Multiplying the output by k multiplies every height by k. A negative k reverses the side of the x-axis.',
        'add-input': 'Adding k before evaluating f moves each input coordinate by −k and preserves its height.',
        'scale-input': 'Multiplying the input by k divides each plotted input coordinate by k and preserves its height. A negative k reverses the side of the y-axis.'};
    return <ExerciseCard title="Investigate a graph transformation">
        <p>Use a graphing tool to enter the functions below and create a slider for k. Choose one positive and one negative setting.
            Plot both cases, label the image of P on each curve, and use your observations to explain the pattern.</p>
        <div className="space-y-1 rounded-lg bg-slate-100 px-4 py-2" aria-label="Graphing tool entries">
            <p className="font-mono">f(x) = {baseRule(data)}　for x ∈ {domain(source)}</p>
            <p className="font-mono">g(x) = {changedRule(form)}</p>
            <p>Start with x and y from −{data.extent} to {data.extent}. Keep the domain restriction when you call f.</p>
        </div>
        <TransformationGraph data={data} images={payload.isSolutionView ? investigation.map(c => ({trace: c.trace, label: `k = ${c.k}`})) : []}/>
        {payload.isSolutionView ? <WorkedAnswer>
            <p>In these two runs, the original vertex is P = {point(source.vertex)}.</p>
            {investigation.map((c, i) => <p key={i} data-role="recorded-run"><strong>Run {i + 1}</strong> · k = {c.k} · entered g(x) = {changedRule(form, c.k)}.
                The plotted vertex {i ? 'R' : 'Q'} is {point(c.trace.vertex)}. The input domain is {domain(c.trace)}.</p>)}
            <p>{pattern[form]}</p>
        </WorkedAnswer> : <table className="w-full border-collapse text-left text-base">
            <caption className="text-left font-semibold">Record your plotted cases</caption>
            <thead><tr>{['Setting', 'Chosen k', 'Image of P', 'Observed change'].map(s => <th key={s} className="border border-slate-300 px-2 py-1">{s}</th>)}</tr></thead>
            <tbody>{['Positive', 'Negative'].map(s => <tr key={s}><th className="border border-slate-300 px-2 py-1">{s}</th>
                {[0, 1, 2].map(n => <td className="border border-slate-300" key={n}/>)}</tr>)}</tbody>
        </table>}
    </ExerciseCard>;
}
export const FunctionTransformCaseInvestigation = withConfig(FunctionTransformCaseInvestigationViewSchema, FunctionTransformCaseInvestigationCore);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<typeof id>) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<FunctionTransformCaseInvestigation payload={payload}/>);
};
