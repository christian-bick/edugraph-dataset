import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {ElementaryFormula, DerivativeFormula, Domain, requireDerivativeExpression} from '../derivative-expression-display.tsx';
import {DifferentiateCompositionViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const viewId = 'differentiate-composition';

export function DifferentiateCompositionCore({payload}: {payload: ViewRenderPayload<typeof viewId>}) {
    const data = requireDerivativeExpression(viewId, payload.problem.data);
    if (data.task !== 'composition') throw new ViewValidationError(viewId, 'Expected a composed function.');
    const {inner, outer, excludedInput} = data;
    const innerFormula = <ElementaryFormula rule={inner.rule} />;
    return <ExerciseCard title="Differentiate a composition">
        <p className="font-serif text-xl">f(x) = <ElementaryFormula rule={outer.rule} argument={innerFormula} /></p>
        <p>Identify the inner and outer functions. Find and explain f′(x) using the chain rule, and state where it holds.</p>
        {payload.isSolutionView && <WorkedAnswer>
            <p>The inner function is g(x) = {innerFormula}, so g′(x) = <DerivativeFormula term={inner.derivative} />.</p>
            <p>The outer function is h(t) = <ElementaryFormula rule={outer.rule} symbol="t" />, so
                {' '}h′(t) = <DerivativeFormula term={outer.derivative} symbol="t" />.</p>
            <p>Evaluate the outer derivative at the inner value, then multiply by the inner derivative.</p>
            <p className="font-serif text-xl">f′(x) = h′(g(x)) · g′(x)</p>
            <p className="font-serif text-xl">f′(x) = (<DerivativeFormula term={outer.derivative} argument={innerFormula} />)
                {' · '}(<DerivativeFormula term={inner.derivative} />)</p>
            <p>The derivative holds for <Domain excludedInput={excludedInput} />.</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}

export const DifferentiateComposition = withConfig(DifferentiateCompositionViewSchema, DifferentiateCompositionCore);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<typeof viewId>) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<DifferentiateComposition payload={payload} />);
};
