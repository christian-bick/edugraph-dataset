import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isBinomialSampleProblem} from '../../../../types/problem-guards/binomial-samples.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {proportion, SampleIntervals, sampleContext} from '../binomial-sample-displays.tsx';
import {BinomialIntervalPrecisionViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const id = 'binomial-interval-precision';
type Payload = ViewRenderPayload<typeof id>;
const cell = 'border border-slate-300 px-2 py-1.5';

export function BinomialIntervalPrecisionCore({payload}: {payload: Payload}) {
    const {problem: {data}, seed, isSolutionView} = payload;
    if (!isBinomialSampleProblem(data) || data.relation !== 'precision') {
        throw new ViewValidationError(id, 'Expected two samples with the same estimate, a common confidence level and comparable endpoints.');
    }
    const [small, large] = data.samples;
    const samples = seed % 2 === 0 ? [small, large] : [large, small];
    const context = sampleContext[data.context];
    const name = (index: number) => index === 0 ? 'Sample A' : 'Sample B';
    return <ExerciseCard title="Compare interval precision">
        <p>{context.setup} A success means {context.outcome}. Both samples use independent trials with the same unknown p.</p>
        <p>The table gives the point estimates and nominal {data.confidence}% confidence intervals from the normal-approximation method.</p>
        <table className="w-full border-collapse text-center text-sm" aria-label="Sample counts and confidence intervals">
            <thead className="bg-slate-100"><tr><th scope="col" className={cell}>Sample</th>
                <th scope="col" className={cell}>Trials</th><th scope="col" className={cell}>Successes</th>
                <th scope="col" className={cell}>Estimate</th><th scope="col" className={cell}>Interval</th></tr></thead>
            <tbody>{samples.map(({trials, hits, interval: [lower, upper]}, index) => <tr key={trials}>
                <th scope="row" className={cell}>{name(index)}</th>
                <td className={cell}>{trials}</td><td className={cell}>{hits}</td>
                <td className={cell}>{proportion.format(hits / trials)}</td>
                <td className={cell}>{proportion.format(lower / 1000)} to {proportion.format(upper / 1000)}</td>
            </tr>)}</tbody>
        </table>
        <SampleIntervals samples={samples} />
        <p>For each sample, find the distance from the estimate to each endpoint. Explain which estimate is more precise
            and interpret the confidence level across repeated samples.</p>
        {isSolutionView && <WorkedAnswer>
            {samples.map(({trials, hits, interval: [lower, upper]}, index) => {
                const center = 1000 * hits / trials;
                return <p key={trials} data-role="binomial-margin-answer">
                    <strong>{name(index)}.</strong> The lower endpoint is {(center - lower) / 10} percentage points below the estimate.
                    The upper endpoint is {(upper - center) / 10} percentage points above it.
                </p>;
            })}
            <p>{name(samples.indexOf(large))} gives the more precise estimate. The confidence level and observed proportions are the same.
                A larger number of independent trials reduces the standard error, so both endpoints are closer to the estimate.</p>
            <p data-role="binomial-coverage-answer">Across many fresh samples drawn under the same conditions, this method is designed
                to produce intervals that contain the fixed p about {data.confidence}% of the time when the normal approximation is suitable.</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}

const View = withConfig(BinomialIntervalPrecisionViewSchema, BinomialIntervalPrecisionCore);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: Payload) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload} />);
};
