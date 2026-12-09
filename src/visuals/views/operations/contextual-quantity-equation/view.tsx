import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {growthQuantities} from '../growth-model-tasks.tsx';
import {NonlinearEquationModel} from '../nonlinear-quantity-context.tsx';
import {ContextualQuantityEquationViewSchema} from './spec.ts';
import '../../../../tailwind.css';

type Payload = ViewRenderPayload<'contextual-quantity-equation'>;
export function ContextualQuantityEquationCore({payload}: {payload: Payload}) {
    const {data} = payload.problem;
    const answer = payload.isSolutionView;
    if (data.kind === 'quadratic-rational-context') return <NonlinearEquationModel data={data} solved={answer} />;
    if (data.family !== 'exponential') throw new ViewValidationError('contextual-quantity-equation', 'Expected an exponential amount rule.');
    const {quantity, unit, time} = growthQuantities[data.context];
    const {initial, factor, percent} = data.exponential;
    const {minimum, maximum} = data.interval;
    return <ExerciseCard title="Write an exponential quantity rule">
        <p>{quantity} is initially {initial} {unit}. Each {time} the amount {percent < 0 ? 'decreases' : 'increases'}
            {' '}by {Math.abs(percent)}% of its amount at the start of that {time}.</p>
        <p>The model tracks whole {time}s from {minimum} to {maximum} since the start. Name the varying quantities
            and write a rule for the amount at any admissible time.</p>
        {answer && <WorkedAnswer>
            <p>Let t be elapsed time in whole {time}s from {minimum} to {maximum}. Let A(t) be the dependent amount in {unit}.</p>
            <p>Multiplying by {factor} once per {time} gives A(t) = {initial} · {factor}<sup>t</sup>.
                At t = {data.equality.input}, the rule gives {data.equality.output} {unit}.</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}
const View = withConfig(ContextualQuantityEquationViewSchema, ContextualQuantityEquationCore);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: Payload) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload} />);
};
