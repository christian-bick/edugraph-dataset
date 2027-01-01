import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {ElementaryFormula, DerivativeFormula, Domain, requireDerivativeExpression} from '../derivative-expression-display.tsx';
import {ElementaryDerivativeViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const viewId = 'elementary-derivative';

export function ElementaryDerivativeCore({payload}: {payload: ViewRenderPayload<typeof viewId>}) {
    const data = requireDerivativeExpression(viewId, payload.problem.data);
    if (!('expression' in data)) throw new ViewValidationError(viewId, 'Expected an elementary function.');
    const {expression, task, excludedInput} = data;
    const steps = {
        constant: 'A constant has zero derivative.',
        power: 'Multiply the coefficient by the exponent and reduce that exponent by one.',
        exponential: 'For a positive constant base b, differentiating bˣ keeps bˣ and multiplies it by ln(b). For base e, ln(e) = 1.',
        trigonometric: expression.rule.kind === 'trigonometric' && expression.rule.function === 'cos'
            ? 'The derivative of the cosine of a radian input is minus the sine.'
            : 'The derivative of the sine of a radian input is the cosine.'
    };
    return <ExerciseCard title="Find an elementary derivative">
        <p className="font-serif text-xl">f(x) = <ElementaryFormula rule={expression.rule} /></p>
        {task === 'trigonometric' && <p>The angle x is measured in radians.</p>}
        <p>Find f′(x) and state where it is valid.</p>
        {payload.isSolutionView && <WorkedAnswer>
            <p>{steps[task]}</p>
            <p className="font-serif text-xl">f′(x) = <DerivativeFormula term={expression.derivative} /></p>
            <p>The derivative holds for <Domain excludedInput={excludedInput} />.</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}

export const ElementaryDerivative = withConfig(ElementaryDerivativeViewSchema, ElementaryDerivativeCore);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<typeof viewId>) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<ElementaryDerivative payload={payload} />);
};
