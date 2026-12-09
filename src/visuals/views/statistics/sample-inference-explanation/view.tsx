import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isPopulationSamplingProblem} from '../../../../types/problem-guards/population-sampling.ts';
import type {SampleParameterEstimateProblem} from '../../../../types/problems.ts';
import {validateProblemData, ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {
    clubName,
    formatSampleStatistic,
    SamplingAnswer,
    SamplingCard,
    SamplingObservationTable,
    SamplingRoster,
    UniformRosterRule
} from '../population-sampling-presentation.tsx';
import {SampleInferenceExplanationViewSchema} from './spec.ts';
import '../../../../tailwind.css';
const id = 'sample-inference-explanation';
export function SampleInferenceExplanation({data, answer}: {data: SampleParameterEstimateProblem; answer: boolean}) {
    validateProblemData(id, data, ['kind', 'profile', 'roster', 'draw', 'observations', 'estimate', 'tape']);
    if (!isPopulationSamplingProblem(data) || data.profile !== 'infer')
        throw new ViewValidationError(id, 'Expected a random roster sample with an exact statistic.');
    const mean = data.estimate.kind === 'mean',
        statistic = mean ? 'mean' : 'proportion',
        result = formatSampleStatistic(data.estimate);
    if (
        data.inference &&
        (data.inference.parameter !== (mean ? 'mean-minutes' : 'support-proportion') ||
            data.inference.unobservedMembers !== data.roster.length - data.estimate.count)
    )
        throw new ViewValidationError(id, 'The parameter and unobserved roster must agree with the sample.');
    const parameter = mean
        ? 'mean time spent on the activity by all club members at the last meeting'
        : 'proportion of all club members who support moving meetings to after school';
    return (
        <SamplingCard title="How does a random sample inform a population parameter?">
            <p className="mt-3">
                The {clubName(data.club)} wants to know the {parameter}.{' '}
                {mean ? 'Every member attended the last meeting.' : ''} Only the sample members’ responses are available.
            </p>
            <SamplingRoster club={data.club} roster={data.roster} />
            <div className="my-3 text-base">
                <UniformRosterRule size={data.size} />
            </div>
            <SamplingObservationTable records={data.observations} kind={data.estimate.kind} />
            <p className="mt-3">
                The sample {statistic} is {result}. Explain how the way the members were selected lets this statistic inform
                the unknown population parameter. Why might another sample of the same size give a different estimate?
            </p>
            {answer && (
                <SamplingAnswer>
                    <p>
                        The statistic {result} summarizes the {data.estimate.count} observed responses. The parameter is the{' '}
                        {parameter}, including members outside the sample.
                    </p>
                    <p>
                        The random-digit rule samples from the entire roster without replacement. Every group of {data.size}{' '}
                        distinct members has the same chance of selection. The sample {statistic} therefore provides a
                        reasonable estimate of the population {statistic}.
                    </p>
                    <p>
                        {data.inference
                            ? `The ${data.inference.unobservedMembers} members outside this draw`
                            : 'Members outside this draw'}{' '}
                        may have different responses. A new random draw can select different members and yield another
                        statistic even though the population parameter stays fixed.
                    </p>
                </SamplingAnswer>
            )}
        </SamplingCard>
    );
}
const View = withConfig(SampleInferenceExplanationViewSchema, ({payload}: {payload: ViewRenderPayload<typeof id>}) => (
    <SampleInferenceExplanation data={payload.problem.data} answer={payload.isSolutionView} />
));
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined')
    window.renderView = (payload: ViewRenderPayload<typeof id>) => {
        const el = document.getElementById('view');
        if (!el) return;
        root ??= createRoot(el);
        root.render(<View payload={payload} />);
    };
