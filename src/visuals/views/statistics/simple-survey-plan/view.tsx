import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isSurveyPlanningProblem} from '../../../../types/problem-guards/survey-planning.ts';
import type {SurveyPlanningTopic} from '../../../../types/survey-planning.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {type SimpleSurveyPlanViewConfig, SimpleSurveyPlanViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'simple-survey-plan';

const topics: Record<SurveyPlanningTopic, {decision: string; question: string}> = {
    'library-books': {
        decision: 'The school library is choosing what type of book to add next.',
        question: 'Which of these types of books would you most like to borrow? Choose one option.'
    },
    'break-activities': {
        decision: 'The student council is choosing a new activity to offer at break time.',
        question: 'Which of these activities would you most like to do at break time? Choose one option.'
    },
    'school-clubs': {
        decision: 'The school can offer one more after-school club and wants students’ preferences.',
        question: 'Which of these clubs would you most like to join? Choose one option.'
    },
    'class-trip': {
        decision: 'The teachers are choosing a destination for a class trip.',
        question: 'Which of these places would you prefer to visit on a class trip? Choose one option.'
    }
};

interface CoreProps {
    config: SimpleSurveyPlanViewConfig;
    payload: ViewRenderPayload<typeof VIEW_ID>;
}

export function SimpleSurveyPlanCore({payload}: CoreProps) {
    const data = payload.problem.data;
    if (!isSurveyPlanningProblem(data)) {
        throw new ViewValidationError(VIEW_ID, 'The survey needs one categorical variable and a feasible sample of the population.');
    }
    const {decision, question} = topics[data.topic];
    return (
        <main className="w-[660px] max-w-full rounded-2xl bg-white p-7 font-sans text-slate-800">
            <h1 className="text-xl font-bold">Write a survey plan.</h1>
            <div className="mt-4 rounded-xl border-l-4 border-sky-500 bg-slate-50 p-4 leading-relaxed">
                <p>{decision}</p>
                <p>They want the views of students in Classes A, B and C. Each class has {data.studentsPerClass} students.</p>
                <ul className="mt-3 flex flex-wrap gap-2" aria-label="Possible responses">
                    {data.responseOptions.map(option => <li key={option} data-role="response-option"
                        className="rounded-full border border-slate-300 bg-white px-3 py-1 text-sm">{option}</li>)}
                </ul>
            </div>
            <ol className="mt-4 list-decimal space-y-1 pl-6">
                <li>Choose a smaller group of students to ask.</li>
                <li>Write a fair question you will ask everyone.</li>
                <li>Explain how you will record one response per person.</li>
            </ol>
            {payload.isSolutionView && (
                <section className="mt-4 space-y-3 rounded-xl bg-emerald-50 p-4 leading-relaxed" aria-label="One possible survey plan">
                    <p data-role="survey-sample">
                        <strong>Choose respondents.</strong> Draw {data.samplePerClass} different students at random from each class list.
                        Ask the selected students so all three classes are included.
                    </p>
                    <p data-role="survey-question"><strong>Ask everyone the same question.</strong> “{question}”</p>
                    <p data-role="survey-recording">
                        <strong>Record the responses.</strong> Give each selected student a code and make one row for their choice.
                        Use the same options for everyone. Keep repeated choices and record “No response” for any skipped answer.
                    </p>
                    <table className="w-full max-w-[330px] border-collapse text-left text-sm" aria-label="Example blank response record">
                        <thead>
                            <tr>
                                <th scope="col" className="border border-emerald-200 px-3 py-1">Respondent code</th>
                                <th scope="col" className="border border-emerald-200 px-3 py-1">Chosen option</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr><td className="border border-emerald-200 px-3 py-2">P01</td><td className="border border-emerald-200 px-3 py-2" /></tr>
                            <tr><td className="border border-emerald-200 px-3 py-2">P02</td><td className="border border-emerald-200 px-3 py-2" /></tr>
                        </tbody>
                    </table>
                </section>
            )}
        </main>
    );
}

export const SimpleSurveyPlan = withConfig(SimpleSurveyPlanViewSchema, SimpleSurveyPlanCore);

let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        if (!root) root = createRoot(container);
        root.render(<SimpleSurveyPlan payload={payload} />);
    };
}
