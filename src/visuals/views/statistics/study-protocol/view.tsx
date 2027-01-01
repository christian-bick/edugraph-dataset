import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isSurveyPlanningProblem} from '../../../../types/problem-guards/survey-planning.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {surveyTopics} from '../survey-planning-format.ts';
import {StudyProtocolViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const id = 'study-protocol';
const classes = ['A', 'B', 'C'] as const;
const cell = 'border border-emerald-200 px-2 py-1 text-left';

function ProtocolDraft() {
    const prompts = [
        ['Population and statistical question', 'Whose preferences will this study describe, and what will it ask?'],
        ['Sampling rule', 'Describe how you would choose respondents.'],
        ['Neutral questionnaire item', 'Write the item each person receives.'],
        ['Recording rule', 'Show the fields for one observation.']
    ];
    return <dl className="grid gap-3 md:grid-cols-2" aria-label="Study protocol template" data-role="study-protocol-draft">
        {prompts.map(([label, prompt]) => <div key={label}>
            <dt className="text-sm font-semibold">{label}</dt>
            <dd className="mt-1 min-h-16 rounded border border-slate-400 px-2 py-1 text-base text-slate-500">{prompt}</dd>
        </div>)}
    </dl>;
}

export function StudyProtocolCore({payload}: {payload: ViewRenderPayload<typeof id>}) {
    const {data} = payload.problem;
    if (!isSurveyPlanningProblem(data)) throw new ViewValidationError(id, 'Expected one categorical study with a feasible sampling frame.');
    const {decision, question} = surveyTopics[data.topic];
    return <ExerciseCard title="Design a data collection protocol">
        <section className="space-y-2 rounded-lg border border-slate-200 bg-slate-50 p-3" aria-label="Study brief">
            <p>{decision} The study concerns Classes A, B and C, with {data.studentsPerClass} students in each class.</p>
            <p><strong>Response options</strong> {data.responseOptions.join(', ')}.</p>
        </section>
        <p>Choose the population and a sampling rule. Design a neutral questionnaire item and show how to record each observation.</p>
        {payload.isSolutionView ? <WorkedAnswer>
            <p data-role="study-protocol-population"><strong>Population and question.</strong> Study all students in Classes A, B and C.
                Which option would students in these three classes choose?</p>
            <p data-role="study-protocol-sampling"><strong>Sampling rule.</strong> Use the complete class rosters as the sampling frame.
                Randomly draw {data.samplePerClass} different students from each list, without replacement.
                All three classes are represented, and every student has the same chance of selection because the class sizes and sample sizes are equal.</p>
            <p data-role="study-protocol-instrument"><strong>Questionnaire item.</strong> Ask every selected student privately, with the same wording and options.
                “{question}”</p>
            <div className="grid items-start gap-2 sm:grid-cols-2" data-role="study-protocol-recording">
                <p><strong>Recording rule.</strong> Make one anonymous row per selected student. Record one response code for their chosen option,
                    or M for a missing answer. Tally codes 1–{data.responseOptions.length} to compare preferences, and count missing answers separately.</p>
                <div className="space-y-1">
                    <p className="text-sm">{data.responseOptions.map((option, i) => <span className="block" key={option}>{i + 1} {option}</span>)}
                        <span>M Missing answer</span></p>
                    <table className="w-full border-collapse text-sm" aria-label="Blank response code record">
                        <thead><tr>{['Respondent ID', 'Class', 'Response code'].map(label =>
                            <th className={cell} scope="col" key={label}>{label}</th>)}</tr></thead>
                        <tbody>{classes.map((label, index) => <tr key={label}>
                            <td className={cell}>R0{index + 1}</td><td className={cell}>{label}</td><td className={cell}>—</td>
                        </tr>)}</tbody>
                    </table>
                </div>
            </div>
        </WorkedAnswer> : <ProtocolDraft />}
    </ExerciseCard>;
}
export const StudyProtocol = withConfig(StudyProtocolViewSchema, StudyProtocolCore);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<typeof id>) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<StudyProtocol payload={payload} />);
};
