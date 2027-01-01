import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {ElementaryFormula, DerivativeFormula, Domain, requireDerivativeExpression} from '../derivative-expression-display.tsx';
import {DifferentiateProductViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const viewId = 'differentiate-product';

export function DifferentiateProductCore({payload}: {payload: ViewRenderPayload<typeof viewId>}) {
    const data = requireDerivativeExpression(viewId, payload.problem.data);
    if (data.task !== 'product') throw new ViewValidationError(viewId, 'Expected two factors.');
    const {factors: [u, v], excludedInput} = data;
    return <ExerciseCard title="Differentiate a product">
        <p className="font-serif text-xl">f(x) = (<ElementaryFormula rule={u.rule} />)(<ElementaryFormula rule={v.rule} />)</p>
        <p>Identify the two factors, find their derivatives and apply the product rule. State the differentiability domain.</p>
        {payload.isSolutionView && <WorkedAnswer>
            <p>Take u(x) = <ElementaryFormula rule={u.rule} /> and v(x) = <ElementaryFormula rule={v.rule} />.</p>
            <p>Then u′(x) = <DerivativeFormula term={u.derivative} /> and v′(x) = <DerivativeFormula term={v.derivative} />.</p>
            <p>Each product term differentiates one factor and keeps the other factor unchanged.</p>
            <p className="font-serif text-xl">f′(x) = u′(x)v(x) + u(x)v′(x)</p>
            <p className="font-serif text-xl">f′(x) = (<DerivativeFormula term={u.derivative} />)(<ElementaryFormula rule={v.rule} />)
                {' + '}(<ElementaryFormula rule={u.rule} />)(<DerivativeFormula term={v.derivative} />)</p>
            <p>The derivative holds for <Domain excludedInput={excludedInput} />.</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}

export const DifferentiateProduct = withConfig(DifferentiateProductViewSchema, DifferentiateProductCore);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<typeof viewId>) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<DifferentiateProduct payload={payload} />);
};
