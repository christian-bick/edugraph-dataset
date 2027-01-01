import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {requireLocalRate} from '../local-rate-display.tsx';
import {factorText, Polynomial, signedInteger} from '../polynomial-operation-display.tsx';
import {LocalLinearMeaningViewSchema, type LocalLinearMeaningViewConfig} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'local-linear-meaning';

export function LocalLinearMeaningCore({payload}: {
    payload: ViewRenderPayload<typeof VIEW_ID>; config: LocalLinearMeaningViewConfig;
}) {
    const data = requireLocalRate(VIEW_ID, payload.problem.data, 'linearization');
    const [near, far] = data.approximations!;
    const {at, valueAt, derivative} = data;
    const [,, quadratic] = data.coefficients;
    return <ExerciseCard title="Explain why a tangent predicts nearby values">
        <p className="font-serif text-xl">f(x) = <Polynomial values={data.coefficients} symbol="x" /></p>
        <p>At a = {at}, f(a) = {signedInteger(valueAt)} and f′(a) = {signedInteger(derivative.atInput)}.</p>
        <p>Explain why f(a) + f′(a)h predicts f(a + h) for small h. What does the coefficient of h represent,
            and what changes when the input is farther from a?</p>
        {payload.isSolutionView && <WorkedAnswer>
            <p>Start at f(a) and add the tangent slope f′(a) times the input change h.
                Here the prediction is {signedInteger(valueAt)} + {factorText(derivative.atInput)}h.</p>
            <p>At h = {near.h}, the line predicts {signedInteger(near.linearValue)} and the curve gives {signedInteger(near.actualValue)}.
                The exact quadratic correction is {factorText(quadratic)}h².</p>
            <p>That correction is very small near h = 0. For h = {far.h}, the line instead predicts {signedInteger(far.linearValue)}
                {' '}while the curve gives {signedInteger(far.actualValue)}. The squared change makes the error grow farther from a.</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}

export const LocalLinearMeaning = withConfig(LocalLinearMeaningViewSchema, LocalLinearMeaningCore);
let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        if (!root) root = createRoot(container);
        root.render(<LocalLinearMeaning payload={payload} />);
    };
}
