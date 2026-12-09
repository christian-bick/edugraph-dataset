import {createRoot} from 'react-dom/client';
import type {ReactNode} from 'react';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import type {StatisticalReportProblem} from '../../../../types/problems.ts';
import {isPopulationSamplingProblem} from '../../../../types/problem-guards/population-sampling.ts';
import {validateProblemData, ViewValidationError} from '../../../helpers/validation.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {clubName, SamplingRoster} from '../population-sampling-presentation.tsx';
import {StudyDescription} from '../study-design-presentation.tsx';
import {SimulatedFrequencies} from '../simulation-frequency-table.tsx';
import {StatisticalReportCritiqueViewSchema} from './spec.ts';
import '../../../../tailwind.css';
const id = 'statistical-report-critique';
function Report({
    source,
    quote,
    evidence,
    reason,
    answer
}: {
    source: string;
    quote: string;
    evidence: ReactNode;
    reason: string;
    answer: boolean;
}) {
    return (
        <ExerciseCard title="Evaluate the report">
            <p className="font-semibold">{source}</p>
            <blockquote className="border-l-4 border-slate-400 bg-slate-50 p-3">“{quote}”</blockquote>
            {evidence}
            <p>
                Which claims does the evidence warrant? Justify your judgment with the data and the study design. Qualify any
                claim that reaches too far.
            </p>
            {answer && (
                <WorkedAnswer>
                    <p>{reason}</p>
                </WorkedAnswer>
            )}
        </ExerciseCard>
    );
}
export function StatisticalReportCritique({data, answer}: {data: StatisticalReportProblem; answer: boolean}) {
    validateProblemData(id, data, ['kind']);
    if (data.kind === 'population-samples') {
        validateProblemData(id, data, ['size', 'roster', 'fullFrame', 'restrictedFrame']);
        if (!isPopulationSamplingProblem(data) || data.profile !== 'compare' || data.restrictedFrame.length !== data.size)
            throw new ViewValidationError(id, 'Expected the complete later-transport sampling frame.');
        return (
            <Report
                answer={answer}
                source="Club newsletter · Travel survey"
                quote={`All ${data.size} members in our survey have later transportation. Our survey describes everyone on the eligible list, so every member of the club has later transportation.`}
                evidence={
                    <>
                        <SamplingRoster club={data.club} roster={data.roster} />
                        <p>
                            The {clubName(data.club)} shuffled the eligible ID slips ({data.restrictedFrame.join(', ')}) and
                            drew {data.size} without replacement. The roster records the travel arrangements of all{' '}
                            {data.fullFrame.length} members.
                        </p>
                    </>
                }
                reason={`The first claim is warranted. There were exactly ${data.size} eligible IDs and all were drawn, so the survey covered the entire later-transport group. Early-bus members had no chance of selection. The roster includes them, so the claim about every club member is false.`}
            />
        );
    }
    if (data.kind === 'study-design-cases') {
        validateProblemData(id, data, ['topic', 'cases']);
        const study = data.cases[0],
            method = data.topic.treatments[study.higherGroup],
            cause = study.reportedClaim === 'cause',
            assigned = study.assignment === 'balanced-lottery';
        const association = `The observed completion rate was higher with ${method}.`;
        const quote =
            association +
            (cause
                ? ' The difference estimates an effect of method on these participants under the study conditions. Chance variation remains possible.'
                : ' This is an association within the participating groups.');
        const reason = !cause
            ? `The two observed success fractions support the reported association. Its scope is limited to the participants.`
            : assigned
              ? `Random allocation supports comparing methods causally for these participants. The report allows for chance variation and makes no wider population claim.`
              : `Only the observed association is supported. Participants chose their own method, so ${data.topic.confounder} could affect both the choice and completion. The experiment needed to isolate an effect did not take place.`;
        const [x, y] = study.successes,
            [m, n] = study.groupSizes;
        return (
            <Report
                answer={answer}
                source="Program evaluation team · Outcome report"
                quote={quote}
                evidence={
                    <div className="space-y-1 text-base">
                        <p>
                            Population: {data.topic.population}. Completion means the participant {data.topic.response}.
                        </p>
                        <StudyDescription study={study} topic={data.topic} />
                    </div>
                }
                reason={`The observed fractions are ${x}/${m} and ${y}/${n}. ${reason}`}
            />
        );
    }
    validateProblemData(id, data, [
        'sampleSize',
        'statistic',
        'surveyEstimate',
        'radius',
        'interval',
        'covered',
        'coveragePercent',
        'errorCounts',
        'precisionClaim'
    ]);
    const mean = data.statistic === 'mean',
        n = data.sampleSize,
        unit = mean ? ' minutes' : ' percentage points';
    const estimate = (v: number) => (mean ? `${v / n} minutes` : `${(100 * v) / n}%`);
    const radius = ((mean ? 1 : 100) * data.radius) / n,
        interval = `[${estimate(data.interval[0])}, ${estimate(data.interval[1])}]`;
    const prefix = `Our survey interval is ${interval}.`;
    const quote =
        prefix +
        (data.precisionClaim === 'guaranteed'
            ? ' The true population value is guaranteed to fall in this interval.'
            : ` The estimated margin of ${radius}${unit} covers at least ${data.coveragePercent}% of the simulated errors under our model.`);
    const reason =
        `A radius of ${radius}${unit} covers ${data.covered} of ${data.simulatedEstimates.length} simulated errors. ` +
        (data.precisionClaim === 'guaranteed'
            ? 'Empirical coverage under a model cannot guarantee inclusion for this particular survey. Report the model-based margin and its assumptions.'
            : 'The simulation supports the stated coverage for this model. Using it for the population assumes a representative random sample and a reasonable response model.');
    return (
        <Report
            answer={answer}
            source="City travel office · Survey precision report"
            quote={quote}
            evidence={
                <>
                    <p>
                        A random roster sample of {n} commuters gave {mean ? 'a mean wait' : 'a pass-use proportion'} of{' '}
                        {estimate(data.surveyEstimate)}. Each of {data.simulatedEstimates.length} simulated surveys
                        independently drew {n} responses with model {mean ? 'mean' : 'proportion'} {estimate(data.parameter)}
                        . The margin is the smallest radius covering at least {data.coveragePercent}% of those absolute
                        errors.
                    </p>
                    <SimulatedFrequencies
                        label={mean ? 'Absolute error (min)' : 'Absolute error (points)'}
                        entries={data.errorCounts.map(({error, count}) => [String(((mean ? 1 : 100) * error) / n), count])}
                    />
                </>
            }
            reason={reason}
        />
    );
}
const View = withConfig(StatisticalReportCritiqueViewSchema, ({payload}: {payload: ViewRenderPayload<typeof id>}) => (
    <StatisticalReportCritique data={payload.problem.data} answer={payload.isSolutionView} />
));
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined')
    window.renderView = (payload: ViewRenderPayload<typeof id>) => {
        const el = document.getElementById('view');
        if (!el) return;
        root ??= createRoot(el);
        root.render(<View payload={payload} />);
    };
