import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {LocalRateContextLine, LocalRateFormula, localRateContext, requireLocalRate} from '../local-rate-display.tsx';
import {factorText, signedInteger} from '../polynomial-operation-display.tsx';
import {InstantaneousRateCalculationViewSchema, type InstantaneousRateCalculationViewConfig} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'instantaneous-rate-calculation';

export function InstantaneousRateCalculationCore({payload}: {
    payload: ViewRenderPayload<typeof VIEW_ID>; config: InstantaneousRateCalculationViewConfig;
}) {
    const data = requireLocalRate(VIEW_ID, payload.problem.data, 'instantaneous');
    const {rateUnit} = localRateContext(data);
    return <ExerciseCard title="Calculate an instantaneous rate">
        <LocalRateContextLine data={data} />
        <LocalRateFormula data={data} />
        <p>Differentiate the rule and find the signed rate at t = {data.at}. Include the rate units.</p>
        {payload.isSolutionView && <WorkedAnswer>
            <LocalRateFormula data={data} derivative />
            <p>f′({data.at}) = {signedInteger(data.derivative.slope)} · {data.at} + {factorText(data.derivative.constant)}
                {' = '}<strong>{signedInteger(data.derivative.atInput)} {rateUnit}</strong>.</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}

export const InstantaneousRateCalculation = withConfig(InstantaneousRateCalculationViewSchema, InstantaneousRateCalculationCore);
let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        if (!root) root = createRoot(container);
        root.render(<InstantaneousRateCalculation payload={payload} />);
    };
}
