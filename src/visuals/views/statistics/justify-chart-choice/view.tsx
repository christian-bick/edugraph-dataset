import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {validateProblemData} from '../../../helpers/validation.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {JustifyChartChoiceViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const id = 'justify-chart-choice';
type Payload = ViewRenderPayload<typeof id>;

export function JustifyChartChoiceCore({payload}: {payload: Payload}) {
    const {problem: {data}, isSolutionView} = payload;
    validateProblemData(id, data, ['kind', 'topic', 'labelHeading', 'valueHeading', 'rows', 'goal', 'chart', 'evidence', 'alternative']);
    return <ExerciseCard title="Choose a display for the data">
        <p className="font-semibold">{data.topic}</p>
        <table className="w-full border-collapse text-sm">
            <thead className="bg-slate-100"><tr><th scope="col" className="p-2 text-left">{data.labelHeading}</th><th scope="col" className="w-44 p-2 text-right">{data.valueHeading}</th></tr></thead>
            <tbody>{data.rows.map(({label, value}) => <tr key={label} className="border-b border-slate-200">
                <th scope="row" className="px-2 py-1 text-left font-medium">{label}</th><td className="px-2 py-1 text-right tabular-nums">{value}</td>
            </tr>)}</tbody>
        </table>
        <p><strong>Goal</strong> {data.goal}</p>
        <p>Choose a bar chart, pie chart, line graph, histogram or box plot. Explain what it shows for this goal and what would be harder to see in another plausible display.</p>
        {isSolutionView && <WorkedAnswer>
            <p className="font-semibold">{data.chart}</p>
            <p>{data.evidence}</p>
            <p>{data.alternative}</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}

const View = withConfig(JustifyChartChoiceViewSchema, JustifyChartChoiceCore);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: Payload) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload} />);
};
