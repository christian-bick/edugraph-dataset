import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isRateAccumulationProblem} from '../../../../types/rate-accumulation-problems.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {affineCalculusText, CalculusLinePlot, calculusValue, scalarValue, SignedRateFill} from '../calculus-display.tsx';
import {GeometricFundamentalTheoremViewSchema, type GeometricFundamentalTheoremViewConfig} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'geometric-fundamental-theorem';

export function GeometricFundamentalTheoremCore({payload}: {
    payload: ViewRenderPayload<typeof VIEW_ID>; config: GeometricFundamentalTheoremViewConfig;
}) {
    const {data} = payload.problem;
    if (!isRateAccumulationProblem(data) || data.task !== 'theorem' || !data.strip) {
        throw new ViewValidationError(VIEW_ID, 'Expected one continuous rate with a signed strip refinement.');
    }
    const {strip, rule, interval} = data;
    const [start, end] = interval;
    const height = scalarValue(strip.height);
    return <ExerciseCard title="Explain why accumulated area has derivative f">
        <p>Let A(x) = ∫<sub>{start}</sub><sup>x</sup> f(t) dt for {start} ≤ x ≤ {end}.
            The example shows f(t) = {affineCalculusText(rule, 't')} at x = {strip.at}.</p>
        <div className="grid gap-3 sm:grid-cols-2">
            {[strip.refinements[3]!, strip.refinements[2]!].map(step => {
                const h = scalarValue(step.width);
                return <figure className="text-center text-sm" key={h}>
                    <CalculusLinePlot rule={rule} interval={interval} xLabel="Input t" yLabel="Height f(t)" annotations={axes => <>
                        <SignedRateFill rule={rule} from={start} to={strip.at} axes={axes} />
                        <SignedRateFill rule={rule} from={strip.at} to={strip.at + h} axes={axes} strip />
                        <circle cx={axes.x(strip.at)} cy={axes.y(height)} r="3.5" fill="#172554" />
                    </>} />
                    <figcaption>Highlighted strip from x to x + h, with h = {calculusValue(step.width)}</figcaption>
                </figure>;
            })}
        </div>
        <p>Explain what the signed change A(x + h) − A(x) represents and what its quotient by h approaches as h tends to zero.
            Deduce A′ = f for a continuous f and use that result to explain why an integral equals a difference of primitive values.</p>
        {payload.isSolutionView && <WorkedAnswer>
            <p>A(x + h) − A(x) is the signed integral from x to x + h. Dividing by h gives the average height over the strip.
                If h is negative, reversing the bounds reverses the numerator’s sign, and h has the same reversal.</p>
            <p>The average lies between the smallest and largest heights on the strip. For a continuous f both bounds
                approach f(x), so the average does too and A′(x) = f(x). In the example at x = {strip.at}, the target height
                is <strong>{calculusValue(strip.height)}</strong>.</p>
            <p>In order of h = {strip.refinements.map(step => calculusValue(step.width)).join(', ')}, the example’s
                averages are {strip.refinements.map(step => calculusValue(step.average)).join(', ')}.</p>
            <p>For a primitive F, A′ and F′ are both f on the interval. Thus A − F is constant. If A starts at a, then
                A(a) = 0, and A(b) = F(b) − F(a). This is the signed integral from a to b.</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}

export const GeometricFundamentalTheorem = withConfig(GeometricFundamentalTheoremViewSchema, GeometricFundamentalTheoremCore);
let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        if (!root) root = createRoot(container);
        root.render(<GeometricFundamentalTheorem payload={payload} />);
    };
}
