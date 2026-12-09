import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {ContextualJointQuantityEquationViewSchema} from './spec.ts';
import '../../../../tailwind.css';

type Payload = ViewRenderPayload<'contextual-joint-quantity-equation'>;
const View = withConfig(ContextualJointQuantityEquationViewSchema, ({payload}: {payload: Payload}) => {
    const {quantities, conditions, situation} = payload.problem.data;
    const [condition] = conditions;
    if (conditions.length !== 1 || !condition || condition.relation !== '=' || condition.quantity !== 'cost'
        || quantities.length < 2 || quantities.length > 3) {
        throw new ViewValidationError('contextual-joint-quantity-equation', 'Expected one joint cost equation.');
    }
    const expression = quantities.map((quantity, i) => `${condition.coefficients[i]}${quantity.symbol}`).join(' + ');
    return <ExerciseCard title="Write one equation for the quantities">
        <p>{situation} The order must cost exactly {condition.bound} dollars in total.</p>
        <ul className="list-disc space-y-1 pl-5">
            {quantities.map(({symbol, name, cost}) => <li key={symbol}>{name} cost {cost} dollars per item.</li>)}
        </ul>
        <p>Define one variable for each whole-item quantity. Write an equation that expresses the total cost condition.</p>
        {payload.isSolutionView && <WorkedAnswer>
            {quantities.map(({symbol, name}) => <p key={symbol}>Let {symbol} be the number of {name} ordered, a nonnegative whole number.</p>)}
            <p>{expression} = {condition.bound}. Each product is one item type’s cost in dollars. Their sum states the joint requirement.</p>
        </WorkedAnswer>}
    </ExerciseCard>;
});
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: Payload) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload} />);
};
