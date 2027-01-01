import {createRoot} from 'react-dom/client';
import {affineCalculusIntegral, calculusFraction} from '../../../../types/calculus-affine.ts';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isRateAccumulationProblem} from '../../../../types/rate-accumulation-problems.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {calculusValue} from '../calculus-display.tsx';
import {primitiveText, RatePremise, rateSituation} from '../rate-accumulation-display.tsx';
import {StockFromRateViewSchema, type StockFromRateViewConfig} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'stock-from-rate';

export function StockFromRateCore({payload}: {payload: ViewRenderPayload<typeof VIEW_ID>; config: StockFromRateViewConfig}) {
    const {data} = payload.problem;
    if (!isRateAccumulationProblem(data) || data.task !== 'stock') throw new ViewValidationError(VIEW_ID, 'Expected one stock and its signed rate.');
    const [start, end] = data.interval;
    const {unit} = rateSituation(data);
    const lower = affineCalculusIntegral(data.rule, calculusFraction(0), calculusFraction(start));
    const upper = affineCalculusIntegral(data.rule, calculusFraction(0), calculusFraction(end));
    return <ExerciseCard title="Recover the amount from its rate">
        <RatePremise data={data} showRule />
        <p>Use the given start time and the rate to find the amount at t = {end} h. Show the signed change before adding the starting amount.</p>
        {payload.isSolutionView && <WorkedAnswer>
            <p>One primitive of the rate is F(t) = {primitiveText(data)}. The signed change is the integral from {start} to {end}.</p>
            <p className="font-serif text-xl">∫<sub>{start}</sub><sup>{end}</sup> r(t) dt = F({end}) − F({start})
                {' = '}{calculusValue(upper)} − ({calculusValue(lower)}) = {calculusValue(data.netChange)} {unit}</p>
            <p>Add the starting amount. {data.initialStock} + ({calculusValue(data.netChange)}) =
                {' '}<strong>{calculusValue(data.finalStock)} {unit}</strong>.</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}

export const StockFromRate = withConfig(StockFromRateViewSchema, StockFromRateCore);
let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        if (!root) root = createRoot(container);
        root.render(<StockFromRate payload={payload} />);
    };
}
