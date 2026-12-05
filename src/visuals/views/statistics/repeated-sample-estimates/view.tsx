import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isPopulationSamplingProblem} from '../../../../types/problem-guards/population-sampling.ts';
import type {PopulationSamplingProblem} from '../../../../types/problems.ts';
import {validateProblemData, ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {distributionValue} from '../numerical-distribution-format.tsx';
import {clubName, formatSampleStatistic, SamplingAnswer, SamplingCard, SamplingObservationTable,
    SamplingRoster, SamplingTape, UniformRosterRule} from '../population-sampling-presentation.tsx';
import {type RepeatedSampleEstimatesViewConfig, RepeatedSampleEstimatesViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'repeated-sample-estimates';
type RepeatedData = Extract<PopulationSamplingProblem, {profile: 'repeated-roster' | 'repeated-model'}>;

function CompletedSamples({data}: {data: RepeatedData}) {
    const records = data.profile === 'repeated-roster'
        ? data.samples.map(({draw, estimate}) => ({
            digits: data.tape.slice(draw.start, draw.end).join(' '),
            values: 'IDs ' + draw.accepted.join(', '),
            rejected: draw.rejected.map(({position, reason}) => data.tape[position] + (reason === 'duplicate' ? ' (repeat)' : ' (outside roster)')).join(', '),
            estimate
        }))
        : data.samples.map(({start, end, responses, estimate}) => ({
            digits: data.tape.slice(start, end).join(' '),
            values: responses.map(value => value ? 'Yes' : 'No').join(', '),
            rejected: '',
            estimate
        }));
    return <table className="w-full border-collapse text-left text-base" data-role="sampling-completed-samples">
        <caption className="pb-2 text-left font-semibold">Completed samples</caption>
        <thead className="bg-slate-100"><tr>
            <th scope="col" className="border border-slate-200 p-2">Sample</th>
            <th scope="col" className="border border-slate-200 p-2">Digits used</th>
            <th scope="col" className="border border-slate-200 p-2">{data.profile === 'repeated-roster' ? 'Selected students' : 'Simulated responses'}</th>
            <th scope="col" className="border border-slate-200 p-2">Estimate</th>
        </tr></thead>
        <tbody className="bg-white">{records.map(({digits, values, rejected, estimate}, index) => <tr key={index}>
            <th scope="row" className="border border-slate-200 p-2">{index + 1}</th>
            <td className="border border-slate-200 p-2 font-mono">{digits}</td>
            <td className="border border-slate-200 p-2">{values}
                {rejected && <span className="block text-sm text-slate-600">Skipped {rejected}</span>}</td>
            <td className="border border-slate-200 p-2">{estimate.total} ÷ {estimate.count} = {formatSampleStatistic(estimate)}</td>
        </tr>)}</tbody>
    </table>;
}

export function RepeatedSampleEstimatesCore({config, payload}: {config: RepeatedSampleEstimatesViewConfig; payload: ViewRenderPayload<typeof VIEW_ID>}) {
    const {data} = payload.problem;
    validateProblemData(VIEW_ID, data, ['kind', 'profile', 'tape', 'samples', 'spread']);
    if (!isPopulationSamplingProblem(data) || (data.profile !== 'repeated-roster' && data.profile !== 'repeated-model')
        || (data.profile === 'repeated-model') !== Boolean(config.simulated)) {
        throw new ViewValidationError(VIEW_ID, 'Expected repeated estimates with the selected source of sample evidence.');
    }

    const model = data.profile === 'repeated-model';
    const {minimum, maximum, range} = data.spread;
    const unit = model ? '' : ' minutes';
    const count = data.samples.length;
    return <SamplingCard title="Compare estimates from repeated samples">
        {data.profile === 'repeated-roster' ? <>
            <p className="mt-4">All members of the {clubName(data.club)} attended the last meeting.</p>
            <SamplingRoster club={data.club} roster={data.roster} />
            <SamplingObservationTable records={data.observations} kind="mean" isRoster />
            <div className="mt-4"><UniformRosterRule size={data.size} /></div>
            <p className="mt-2">Use the next unused digit to start each new sample. All IDs are eligible again at the start of a sample.</p>
        </> : <p className="mt-4" data-role="sampling-model-rule">
            A model says each simulated member of the {clubName(data.club)} supports the meeting change with probability {distributionValue(data.probability)}.
            Each digit represents one independent response. Digits {data.supportingDigits.join(', ')} mean “Yes.” The other digits mean “No.”
            Take the next {data.size} digits for each new sample.
        </p>}
        <SamplingTape tape={data.tape} />
        <p className="mt-4">Use the digits to make {count} samples of size {data.size}. Find the {model ? 'proportion of “Yes” responses' : 'mean number of minutes'} in each sample.
            Use the smallest and largest estimates to describe the variation.</p>
        {payload.isSolutionView && <SamplingAnswer>
            <CompletedSamples data={data} />
            <p data-role="sampling-estimate-spread">
                The smallest estimate is {distributionValue(minimum)}{unit}, and the largest is {distributionValue(maximum)}{unit}.
                {' '}The range is {distributionValue(range)}{unit}.
                {' '}{range.numerator === 0 ? 'These samples happened to have identical estimates.' : 'The estimates vary even though the samples have the same size.'}
            </p>
            {data.profile === 'repeated-model'
                ? <p>The model proportion is {distributionValue(data.probability)}. Different simulated samples can give different estimates of that proportion.</p>
                : <p>The full-roster mean is {formatSampleStatistic(data.reference)}. The observed range describes variation among these samples.</p>}
        </SamplingAnswer>}
    </SamplingCard>;
}

export const RepeatedSampleEstimates = withConfig(RepeatedSampleEstimatesViewSchema, RepeatedSampleEstimatesCore);

let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
    const container = document.getElementById('view');
    if (container) {
        root ??= createRoot(container);
        root.render(<RepeatedSampleEstimates payload={payload} />);
    }
};
