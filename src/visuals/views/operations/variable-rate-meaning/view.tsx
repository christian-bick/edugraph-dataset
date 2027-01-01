import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {LocalRateContextLine, LocalRateFormula, LocalRateGraph, localRateContext, requireLocalRate} from '../local-rate-display.tsx';
import {VariableRateMeaningViewSchema, type VariableRateMeaningViewConfig} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'variable-rate-meaning';

export function VariableRateMeaningCore({payload, config}: {
    payload: ViewRenderPayload<typeof VIEW_ID>; config: VariableRateMeaningViewConfig;
}) {
    const data = requireLocalRate(VIEW_ID, payload.problem.data, 'rate-behavior');
    if (!config.format) throw new ViewValidationError(VIEW_ID, 'Expected a symbolic or graphical rate display.');
    const {quantity, rateUnit} = localRateContext(data);
    const [start, end] = data.interval;
    const {zero, slope, endpoints} = data.derivative;
    const magnitudes = endpoints.map(Math.abs);
    const greatest = Math.max(...magnitudes);
    const fastest = data.interval.filter((_, index) => magnitudes[index] === greatest);
    return <ExerciseCard title="Describe what the changing rate means">
        <LocalRateContextLine data={data} />
        {config.format === 'graph' ? <LocalRateGraph data={data} /> : <LocalRateFormula data={data} derivative />}
        <p>Use the sign, zero and magnitude of this rate to describe when the {quantity} rises or falls.
            When does it change fastest over the displayed interval?</p>
        {payload.isSolutionView && <WorkedAnswer>
            <p>The rate is {slope > 0 ? 'negative' : 'positive'} for {start} ≤ t &lt; {zero}, so the {quantity}
                {' '}{slope > 0 ? 'decreases' : 'increases'}. At t = {zero} its instantaneous rate is zero.
                For {zero} &lt; t ≤ {end} the rate has the opposite sign, so the {quantity}
                {' '}{slope > 0 ? 'increases' : 'decreases'}.</p>
            <p>The rate’s magnitude shrinks toward t = {zero}, then grows. The {quantity} changes fastest at
                {' '}{fastest.map(time => `t = ${time}`).join(' and ')}, where the magnitude is {greatest} {rateUnit}.
                The rate measures how quickly the quantity changes. The value of the quantity at time t is f(t).</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}

export const VariableRateMeaning = withConfig(VariableRateMeaningViewSchema, VariableRateMeaningCore);
let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        if (!root) root = createRoot(container);
        root.render(<VariableRateMeaning payload={payload} />);
    };
}
