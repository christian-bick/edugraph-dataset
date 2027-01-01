import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isBinomialCountProblem} from '../../../../types/problem-guards/binomial-counts.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {BinomialModelChoiceViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'binomial-model-choice';
type Payload = ViewRenderPayload<typeof VIEW_ID>;
const failureText = {
    'fixed-count': (n: number) => `Spin independently until the first teal result, with a limit of ${n} spins. Count how many teal results the procedure records.`,
    'constant-probability': (n: number, next: string) => `Make ${n} independent spins. Use the original spinner first. For the remaining spins, use a second spinner with probability ${next} of teal. Count the teal results.`,
    independence: (n: number) => `Spin first. For each of the remaining ${n - 1} trials, flip a fair coin. On heads record the first result again. On tails spin the unchanged spinner and record that result. Count the teal entries.`
};
const explanations = {
    'fixed-count': 'The procedure has a stopping rule. The number of trials depends on when the first success occurs.',
    'constant-probability': 'Each of the two spinners can give teal or non-teal. Switching spinners after the first trial changes the success probability.',
    independence: 'Each later entry has the same overall chance of teal, since it is an equal mix of a copy and a fresh spin. Given a teal first result, copying increases the chance of teal on each later trial, so the results are dependent.'
};

export function BinomialModelChoiceCore({payload}: {payload: Payload}) {
    const {problem: {data}, isSolutionView, seed} = payload;
    if (!isBinomialCountProblem(data) || data.relation !== 'model') {
        throw new ViewValidationError(VIEW_ID, 'Expected one fixed-count binomial procedure and one contrasting procedure.');
    }
    const {trials, probability: [a, b]} = data.model;
    const good = `Spin the unchanged spinner ${trials} times independently. Count the teal results.`;
    const {comparison} = data;
    const next = comparison.failure === 'constant-probability' ? comparison.nextProbability.join('/') : '';
    const other = failureText[comparison.failure](trials, next);
    const validFirst = seed % 2 === 0;
    const plans = validFirst ? [good, other] : [other, good];
    return <ExerciseCard title="Decide which count is binomial">
        <p>A spinner has {b} equal sectors, {a} of them teal. Each recorded result is either teal or non-teal.</p>
        <div className="grid gap-3 sm:grid-cols-2">{plans.map((plan, index) => <section key={plan} className="space-y-2 rounded-md border border-slate-300 bg-slate-50 p-3">
            <h2 className="font-semibold">Plan {index + 1}</h2><p>{plan}</p>
        </section>)}</div>
        <p>Which count is binomial? Check the number of trials, the two outcomes, independence and the success probability.
            Give n and p for the binomial count and explain which condition fails in the other plan.</p>
        {isSolutionView && <WorkedAnswer>
            <p data-role="binomial-choice">Plan {validFirst ? 1 : 2} is binomial. There are {trials} fixed trials, each is teal or non-teal,
                the spins are independent, and the unchanged spinner keeps p = {a}/{b} on every spin. Thus n = {trials}.</p>
            <p><strong>Plan {validFirst ? 2 : 1}.</strong> {explanations[comparison.failure]}</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}

const View = withConfig(BinomialModelChoiceViewSchema, BinomialModelChoiceCore);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: Payload) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload} />);
};
