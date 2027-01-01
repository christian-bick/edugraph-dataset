import {createRoot} from 'react-dom/client';
import {isCalculusRefinementsProblem} from '../../../../types/calculus-refinement-problems.ts';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {affineCalculusText} from '../calculus-display.tsx';
import {factorText, Polynomial, signedInteger} from '../polynomial-operation-display.tsx';
import {DifferenceQuotientLimitViewSchema, type DifferenceQuotientLimitViewConfig} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'difference-quotient-limit';

export function DifferenceQuotientLimitCore({payload}: {
    payload: ViewRenderPayload<typeof VIEW_ID>; config: DifferenceQuotientLimitViewConfig;
}) {
    const {data} = payload.problem;
    if (!isCalculusRefinementsProblem(data) || data.task !== 'derivative') {
        throw new ViewValidationError(VIEW_ID, 'Expected one quadratic and an exact difference quotient.');
    }
    const {at, coefficients, derivative, difference, valueAt} = data;
    const incremented = at === 0 ? 'h' : `(${signedInteger(at)} + h)`;
    const quotient = affineCalculusText({slope: difference.quadratic, intercept: difference.linear}, 'h');
    return <ExerciseCard title="Find a derivative from a limit">
        <p className="font-serif text-xl">f(x) = <Polynomial values={coefficients} symbol="x" /></p>
        <p>Find the derivative at x = {signedInteger(at)} from first principles. Form and simplify the difference quotient
            for h ≠ 0, then find its limit as h approaches 0.</p>
        {payload.isSolutionView && <WorkedAnswer>
            <p>First, f({signedInteger(at)}) = {signedInteger(valueAt)}. Substitute {signIncrement(at)} for x in the rule and
                subtract f({signedInteger(at)}).</p>
            <p className="font-serif text-xl"><Polynomial values={coefficients} symbol={incremented} /> − {factorText(valueAt)}
                {' = '}h({quotient})</p>
            <p>Divide by h while h ≠ 0. The difference quotient is {quotient}. Its h-term tends to zero from either side.</p>
            <p className="font-serif text-xl">f′({signedInteger(at)}) = lim<sub>h → 0</sub> ({quotient}) = <strong>{signedInteger(derivative)}</strong></p>
        </WorkedAnswer>}
    </ExerciseCard>;
}

const signIncrement = (at: number) => at === 0 ? 'h' : `${signedInteger(at)} + h`;
export const DifferenceQuotientLimit = withConfig(DifferenceQuotientLimitViewSchema, DifferenceQuotientLimitCore);
let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        if (!root) root = createRoot(container);
        root.render(<DifferenceQuotientLimit payload={payload} />);
    };
}
