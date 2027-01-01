import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import type {NonlinearContextRuleProblem} from '../../../../types/nonlinear-context-rule.ts';
import {isSafeInteger} from '../../../../types/problem-guards/values.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {NonlinearSituationInventionViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'nonlinear-situation-invention';
const positive = (value: unknown): value is number => isSafeInteger(value) && value > 0;

function isValid(data: NonlinearContextRuleProblem): boolean {
    if (!data || data.kind !== 'nonlinear-context-rule') return false;
    switch (data.family) {
        case 'quadratic': return [data.peak, data.peakAt, data.decrease].every(positive) && data.peak > data.decrease * data.peakAt ** 2;
        case 'exponential': return [data.initial, data.factor, data.limit].every(positive) && data.factor > 1;
        case 'inverse': return positive(data.product) && data.pairs?.length === 2 && data.pairs.every(value =>
            positive(value) && data.product % value === 0) && data.pairs[1] > data.pairs[0];
    }
}

function scenario(data: NonlinearContextRuleProblem) {
    if (data.family === 'quadratic') {
        const {peak, peakAt, decrease} = data;
        const end = 2 * peakAt, base = peak - decrease * peakAt ** 2;
        return {
            expression: <>{peak} − {decrease}(<i>x</i> − {peakAt})<sup>2</sup></>,
            feature: 'the turning point',
            context: `The rule gives the height in metres of a ball x seconds after release. Use the observed part of flight, 0 ≤ x ≤ ${end}, during which the height is positive.`,
            verification: `At x = 0 and x = ${end}, the height is ${base} m. At x = ${peakAt}, the squared term is zero and the height reaches its maximum of ${peak} m.`
        };
    }
    if (data.family === 'exponential') {
        const {initial, factor, limit} = data;
        return {
            expression: <>{initial} · {factor}<sup><i>x</i></sup></>,
            feature: 'the fixed growth factor',
            context: `Start a culture with ${initial} colonies. Suppose each colony gives rise to ${factor} colonies each day during the study. Use whole days 0 through ${limit} for x and count colonies as the output.`,
            verification: `The number changes from ${initial} at day 0 to ${initial * factor} at day 1 and ${initial * factor ** 2} at day 2. Each step multiplies by ${factor}.`
        };
    }
    const {product, pairs: [low, high]} = data;
    return {
        expression: <>{product}/<i>x</i></>,
        feature: 'the constant product',
        context: `A team shares ${product} hours of work equally. Let x be the number of workers, from ${low} through ${high} in whole numbers. The output is hours per worker.`,
        verification: `With ${low} workers each takes ${product / low} hours. With ${high} workers each takes ${product / high} hours. Multiplying workers by hours per worker gives the same ${product} total hours.`
    };
}

export function NonlinearSituationInventionCore({payload}: {payload: ViewRenderPayload<typeof VIEW_ID>}) {
    const {problem: {data}, isSolutionView} = payload;
    if (!isValid(data)) throw new ViewValidationError(VIEW_ID, 'Expected one exact nonlinear rule with an admissible example context.');
    const task = scenario(data);
    return <ExerciseCard title="Invent a situation for the rule">
        <p className="text-xl" data-role="given-nonlinear-rule"><i>f</i>(<i>x</i>) = {task.expression}</p>
        <p>Describe a situation for the rule. Name the input and output quantities, give their units and state a suitable domain.
            Explain {task.feature} in your situation and verify the rule with example inputs.</p>
        {isSolutionView && <WorkedAnswer>
            <p className="font-semibold">One possible situation</p><p>{task.context}</p><p>{task.verification}</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}

const View = withConfig(NonlinearSituationInventionViewSchema, NonlinearSituationInventionCore);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload} />);
};
