import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {LocalRateContextLine, LocalRateFormula, localRateContext, requireLocalRate} from '../local-rate-display.tsx';
import {VariableRateRuleViewSchema, type VariableRateRuleViewConfig} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'variable-rate-rule';

export function VariableRateRuleCore({payload}: {
    payload: ViewRenderPayload<typeof VIEW_ID>; config: VariableRateRuleViewConfig;
}) {
    const data = requireLocalRate(VIEW_ID, payload.problem.data, 'rate-rule');
    const {rateUnit, quantity} = localRateContext(data);
    const [start, end] = data.interval;
    return <ExerciseCard title="Write the instantaneous rate as a function">
        <LocalRateContextLine data={data} />
        <LocalRateFormula data={data} />
        <p>Write a rule for the instantaneous rate of the {quantity} for every interior time in the model interval.
            State its domain and units.</p>
        {payload.isSolutionView && <WorkedAnswer>
            <p>Differentiate each term of f(t).</p>
            <LocalRateFormula data={data} derivative />
            <p>This rate rule applies for {start} &lt; t &lt; {end}. Its values are measured in {rateUnit}.</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}

export const VariableRateRule = withConfig(VariableRateRuleViewSchema, VariableRateRuleCore);
let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        if (!root) root = createRoot(container);
        root.render(<VariableRateRule payload={payload} />);
    };
}
