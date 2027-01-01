import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isBinomialSampleProblem} from '../../../../types/problem-guards/binomial-samples.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {proportion, SampleCounts, sampleContext} from '../binomial-sample-displays.tsx';
import {JustifyBinomialEstimateViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const id = 'justify-binomial-estimate';
type Payload = ViewRenderPayload<typeof id>;

export function JustifyBinomialEstimateCore({payload}: {payload: Payload}) {
    const {problem: {data}, isSolutionView} = payload;
    if (!isBinomialSampleProblem(data) || data.relation !== 'estimate') {
        throw new ViewValidationError(id, 'Expected one sample from an independent repeated-trial model.');
    }
    const {sample: {trials, hits}} = data;
    const context = sampleContext[data.context];
    return <ExerciseCard title="Estimate a success probability">
        <p>{context.setup} A success means {context.outcome}. Assume the trials are independent and each has the same unknown success probability p.</p>
        <SampleCounts sample={data.sample} successText={context.successes} />
        <p>Estimate p from the results. Explain why the trial conditions support your estimate and why another sample could give a different estimate.</p>
        {isSolutionView && <WorkedAnswer>
            <p data-role="binomial-estimate-result">The estimated success probability is {hits}/{trials}
                {' '}({proportion.format(hits / trials)}), the observed share of successes.</p>
            <p>Each trial gives one observation about the same p. Independence means a trial’s result does not change the chances on the other trials.
                Over many independent trials the observed share tends to p. A fresh set of {trials} trials can produce a different number
                of successes by chance, so its estimate can change even when p stays fixed.</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}

const View = withConfig(JustifyBinomialEstimateViewSchema, JustifyBinomialEstimateCore);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: Payload) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload} />);
};
