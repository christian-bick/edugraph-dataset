import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {binomialMoments} from '../../../../types/binomial-counts.ts';
import {isBinomialCountProblem} from '../../../../types/problem-guards/binomial-counts.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {decimal, exactFraction, SpinSetup} from '../binomial-count-displays.tsx';
import {BinomialCountSummariesViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'binomial-count-summaries';
type Payload = ViewRenderPayload<typeof VIEW_ID>;

export function BinomialCountSummariesCore({payload}: {payload: Payload}) {
    const {problem: {data}, isSolutionView} = payload;
    if (!isBinomialCountProblem(data) || data.relation !== 'moments') {
        throw new ViewValidationError(VIEW_ID, 'Expected a binomial model paired with an observed count.');
    }
    const {model, observed} = data;
    const [a, b] = model.probability;
    const summary = binomialMoments(model);
    const [numerator, denominator] = summary.mean;
    const sd = Math.sqrt(summary.variance[0] / summary.variance[1]);
    const shifted = observed * denominator - numerator;
    return <ExerciseCard title="Summarize a binomial count">
        <SpinSetup model={model} />
        <p>One run gave {observed} teal results. Find the mean and standard deviation of the success count.
            Interpret each in numbers of successes and compare this run with the spread predicted by the model.</p>
        {isSolutionView && <WorkedAnswer>
            <p data-role="binomial-mean">Mean: np = {model.trials} × {a}/{b} = {exactFraction(...summary.mean)} successes.
                This is the long-run average count across these runs.</p>
            <p data-role="binomial-standard-deviation">Standard deviation: √(np(1 − p)) = √({exactFraction(...summary.variance)})
                {' ≈ '}{decimal.format(sd)} successes. It gives the scale of variation among run counts.</p>
            <p>{shifted === 0 ? 'The observed count equals the mean.' :
                `The observed count is ${decimal.format(Math.abs(shifted) / denominator)} successes ${shifted > 0 ? 'above' : 'below'} the mean,
                about ${decimal.format(Math.abs(shifted) / denominator / sd)} standard deviations away.`}</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}

const View = withConfig(BinomialCountSummariesViewSchema, BinomialCountSummariesCore);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: Payload) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload} />);
};
