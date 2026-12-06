import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isPopulationSamplingProblem} from '../../../../types/problem-guards/population-sampling.ts';
import {validateProblemData, ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {clubName, formatSampleStatistic, SamplingAnswer, SamplingCard, SamplingObservationTable,
    SamplingRoster, SamplingTape, UniformRosterRule} from '../population-sampling-presentation.tsx';
import {SamplePopulationInferenceViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'sample-population-inference';

export function SamplePopulationInferenceCore({payload}: {payload: ViewRenderPayload<typeof VIEW_ID>}) {
    const {data} = payload.problem;
    validateProblemData(VIEW_ID, data, ['kind', 'profile', 'roster', 'tape', 'draw', 'observations', 'estimate']);
    if (!isPopulationSamplingProblem(data) || data.profile !== 'infer') {
        throw new ViewValidationError(VIEW_ID, 'Expected a simple random sample and an exact population estimate.');
    }

    const {estimate} = data;
    const mean = estimate.kind === 'mean';
    const result = formatSampleStatistic(estimate);
    return <SamplingCard title="Estimate a population characteristic">
        {mean && <p className="mt-4">All members of the {clubName(data.club)} attended the last meeting.</p>}
        <p className="mt-4">Use the random sample to estimate {mean
            ? 'the mean time spent on the club activity at the last meeting'
            : 'the proportion of students who support moving meetings to after school'} for the whole {clubName(data.club)}.
            Explain what your estimate suggests about the population.</p>
        <SamplingRoster club={data.club} roster={data.roster} />
        <div className="mt-3 text-base"><UniformRosterRule size={data.size} /></div>
        <SamplingTape tape={data.tape} />
        <SamplingObservationTable records={data.observations} kind={estimate.kind} />
        {payload.isSolutionView && <SamplingAnswer>
            <p data-role="sampling-estimate-work">{mean ? 'Sample mean' : 'Sample proportion'} = {estimate.total} ÷ {estimate.count} = {result}.</p>
            <p>{mean
                ? `The observed times suggest a mean of about ${result} for the whole ${clubName(data.club)}.`
                : `The observed responses suggest roughly ${result} of the whole ${clubName(data.club)} supports the change.`}
            {' '}Another random sample of the same size could yield a different estimate.</p>
        </SamplingAnswer>}
    </SamplingCard>;
}

export const SamplePopulationInference = withConfig(SamplePopulationInferenceViewSchema, SamplePopulationInferenceCore);

let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
    const container = document.getElementById('view');
    if (container) {
        root ??= createRoot(container);
        root.render(<SamplePopulationInference payload={payload} />);
    }
};
