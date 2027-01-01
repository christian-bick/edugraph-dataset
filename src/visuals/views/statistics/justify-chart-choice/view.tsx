import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import type {DisplayChoiceProblem} from '../../../../types/statistical-display-decisions.ts';
import {validateProblemData, ViewValidationError} from '../../../helpers/validation.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {JustifyChartChoiceViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const id = 'justify-chart-choice';
type Payload = ViewRenderPayload<typeof id>;
const displays = {
    'compare-counts': {
        task: 'Compare the number of students in each category and see the differences in counts.',
        chart: 'Bar chart',
        evidence: 'Use the same count scale for all four bars. Differences in bar heights show the differences in numbers of students.',
        alternative: 'In a pie chart, comparing two sector angles gives a less direct reading of the difference in counts.'
    },
    'share-of-total': {
        task: 'Show the share of the entire courtyard given to each use.',
        chart: 'Pie chart',
        evidence: 'Use one circle for the entire courtyard. Each sector occupies the same fraction of the circle as its use occupies of the courtyard.',
        alternative: 'Separate bars show the absolute areas directly. Finding each share of the whole takes an additional calculation.'
    },
    'change-over-time': {
        task: 'Trace rises and falls from one day to the next in date order.',
        chart: 'Line graph',
        evidence: 'Put the dates in order on the horizontal axis and join consecutive measurements. The segments trace the daily increases and decreases.',
        alternative: 'A histogram combines measurements into temperature intervals and loses the order of the days.'
    },
    'interval-frequencies': {
        task: 'Show which equal-width time intervals contain the most and fewest visitors.',
        chart: 'Histogram',
        evidence: 'Put consecutive time intervals of the same width on the horizontal axis. Each bar height shows how many visitors fall in that interval.',
        alternative: 'A box plot summarizes the quartiles and endpoints. Counts in individual time intervals are lost.'
    },
    quartiles: {
        task: 'Show the median and the bounds of the middle half of the lengths in one compact diagram.',
        chart: 'Box plot',
        evidence: 'The line in the box marks the median. The box edges are the lower and upper quartiles and bound the middle half of the ordered lengths.',
        alternative: 'A histogram shows the counts in length intervals. Its grouping can conceal the exact median and quartiles.'
    }
} satisfies Record<DisplayChoiceProblem['goal'], {task: string; chart: string; evidence: string; alternative: string}>;

export function JustifyChartChoiceCore({payload}: {payload: Payload}) {
    const {problem: {data}, isSolutionView} = payload;
    validateProblemData(id, data, ['kind', 'topic', 'labelHeading', 'valueHeading', 'rows', 'goal']);
    if (data.kind !== 'display-choice' || !Object.hasOwn(displays, data.goal)) {
        throw new ViewValidationError(id, 'Expected a data table and a supported display goal.');
    }
    const {task, chart, evidence, alternative} = displays[data.goal];
    return <ExerciseCard title="Choose a display for the data">
        <p className="font-semibold">{data.topic}</p>
        <table className="w-full border-collapse text-sm">
            <thead className="bg-slate-100"><tr><th scope="col" className="p-2 text-left">{data.labelHeading}</th><th scope="col" className="w-44 p-2 text-right">{data.valueHeading}</th></tr></thead>
            <tbody>{data.rows.map(({label, value}) => <tr key={label} className="border-b border-slate-200">
                <th scope="row" className="px-2 py-1 text-left font-medium">{label}</th><td className="px-2 py-1 text-right tabular-nums">{value}</td>
            </tr>)}</tbody>
        </table>
        <p><strong>Goal</strong> {task}</p>
        <p>Choose a bar chart, pie chart, line graph, histogram or box plot. Explain what it shows for this goal and what would be harder to see in another plausible display.</p>
        {isSolutionView && <WorkedAnswer>
            <p className="font-semibold">{chart}</p>
            <p>{evidence}</p>
            <p>{alternative}</p>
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
