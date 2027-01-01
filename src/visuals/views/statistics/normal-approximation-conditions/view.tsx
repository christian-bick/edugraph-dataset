import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {type BernoulliCountParameters, binomialMoments, exactBinomialDistribution, normalCountAdequacy} from '../../../../types/binomial-counts.ts';
import {isBinomialCountProblem} from '../../../../types/problem-guards/binomial-counts.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {asDecimal, BinomialMassChart, decimal, exactFraction} from '../binomial-count-displays.tsx';
import {NormalApproximationConditionsViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'normal-approximation-conditions';
type Payload = ViewRenderPayload<typeof VIEW_ID>;

function conditions(model: BernoulliCountParameters, minimum: number): string {
    const {trials, probability: [a, b]} = model;
    const succeeds = normalCountAdequacy(model, minimum);
    const failures = (b - a) * trials;
    const {variance} = binomialMoments(model);
    const spread = decimal.format(Math.sqrt(variance[0] / variance[1]));
    const shape = a === b - a ? 'The count masses are symmetric around the mean.'
        : a < b - a ? 'Most mass is at smaller counts, with a longer right tail.'
        : 'Most mass is at larger counts, with a longer left tail.';
    return `Expected successes: ${exactFraction(trials * a, b)}. Expected failures: ${exactFraction(failures, b)}.
        ${succeeds ? 'Both meet the criterion, so a normal approximation is reasonable.' : 'One falls below the threshold, so the criterion fails.'}
        ${shape} The standard deviation is about ${spread} successes, which gives the scale of concentration around the mean.`;
}

export function NormalApproximationConditionsCore({payload}: {payload: Payload}) {
    const {problem: {data}, isSolutionView, seed} = payload;
    if (!isBinomialCountProblem(data) || data.relation !== 'normal') {
        throw new ViewValidationError(VIEW_ID, 'Expected two exact count models and an adequacy threshold.');
    }
    const models = seed % 2 === 0 ? [data.model, data.skewedModel] : [data.skewedModel, data.model];
    const maximum = Math.max(...models.flatMap(model => exactBinomialDistribution(model).map(asDecimal)));
    return <ExerciseCard title="Assess a normal approximation">
        <p>Each model counts successes in {data.model.trials} independent trials. Use the rule that both expected successes np and
            expected failures n(1 − p) must be at least {data.minimumExpected}.</p>
        <div className="grid gap-3 sm:grid-cols-2">{models.map((model, index) => <figure key={model.probability.join('/')} className="space-y-1">
            <figcaption className="text-sm font-semibold">Model {index + 1} · p = {model.probability.join('/')}</figcaption>
            <BinomialMassChart model={model} maximum={maximum} />
        </figure>)}</div>
        <p>Decide where the approximation is reasonable. Relate the count probabilities and their shape to n and p.</p>
        {isSolutionView && <WorkedAnswer>
            {models.map((model, index) => <p key={model.probability.join('/')} data-role="normal-condition-proof">
                <strong>Model {index + 1}.</strong> {conditions(model, data.minimumExpected)}</p>)}
        </WorkedAnswer>}
    </ExerciseCard>;
}

const View = withConfig(NormalApproximationConditionsViewSchema, NormalApproximationConditionsCore);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: Payload) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload} />);
};
