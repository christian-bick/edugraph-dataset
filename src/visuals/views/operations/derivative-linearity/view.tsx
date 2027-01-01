import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {ElementaryFormula, DerivativeFormula, Domain, SignedFormulaSum, requireDerivativeExpression} from '../derivative-expression-display.tsx';
import {DerivativeLinearityViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const viewId = 'derivative-linearity';

export function DerivativeLinearityCore({payload}: {payload: ViewRenderPayload<typeof viewId>}) {
    const data = requireDerivativeExpression(viewId, payload.problem.data);
    if (data.task !== 'linearity') throw new ViewValidationError(viewId, 'Expected a linear combination.');
    const {terms: [u, v], weights, result, excludedInput} = data;
    return <ExerciseCard title="Differentiate a linear combination">
        <p className="font-serif text-xl">f(x) = <SignedFormulaSum weights={weights}
            left={<ElementaryFormula rule={u.rule} />} right={<ElementaryFormula rule={v.rule} />} /></p>
        <p>Differentiate term by term. Show what happens to the fixed multipliers, then state the common domain.</p>
        {payload.isSolutionView && <WorkedAnswer>
            <p>Differentiate each function and keep its fixed multiplier.</p>
            <p className="font-serif text-xl">f′(x) = <SignedFormulaSum weights={weights}
                left={<DerivativeFormula term={u.derivative} />} right={<DerivativeFormula term={v.derivative} />} /></p>
            <p className="font-serif text-xl">f′(x) = <DerivativeFormula term={result[0]} /> + (<DerivativeFormula term={result[1]} />)</p>
            <p>The derivative holds for <Domain excludedInput={excludedInput} />.</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}

export const DerivativeLinearity = withConfig(DerivativeLinearityViewSchema, DerivativeLinearityCore);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<typeof viewId>) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<DerivativeLinearity payload={payload} />);
};
