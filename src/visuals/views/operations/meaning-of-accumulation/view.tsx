import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isRateAccumulationProblem} from '../../../../types/rate-accumulation-problems.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {calculusValue} from '../calculus-display.tsx';
import {RatePremise, RateSignGraph, rateSituation} from '../rate-accumulation-display.tsx';
import {MeaningOfAccumulationViewSchema, type MeaningOfAccumulationViewConfig} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'meaning-of-accumulation';

export function MeaningOfAccumulationCore({payload, config}: {
    payload: ViewRenderPayload<typeof VIEW_ID>; config: MeaningOfAccumulationViewConfig;
}) {
    const {data} = payload.problem;
    if (!isRateAccumulationProblem(data) || data.task !== 'meaning' || !config.format) {
        throw new ViewValidationError(VIEW_ID, 'Expected one signed accumulation and its selected representation.');
    }
    const [start, end] = data.interval;
    const {unit} = rateSituation(data);
    const net = calculusValue(data.netChange);
    const positive = data.changes.find(change => change.numerator > 0)!;
    const negative = data.changes.find(change => change.numerator < 0)!;
    const graph = config.format === 'graph';
    const direction = data.netChange.numerator === 0 ? 'The amount is unchanged over the full interval.'
        : `The amount ${data.netChange.numerator > 0 ? 'increases' : 'decreases'} by ${net.replace('−', '')} ${unit} over the full interval.`;
    return <ExerciseCard title="Interpret the signed accumulation">
        <RatePremise data={data} showRule={!graph} />
        {graph ? <><RateSignGraph data={data} /><p>The signed area on the displayed interval is <strong>{net}</strong>.</p></>
            : <p className="font-serif text-xl">∫<sub>{start}</sub><sup>{end}</sup> r(t) dt = {net}</p>}
        <p>Explain what the signed value measures in this situation and why contributions below zero subtract.
            When does the integral alone give the final amount?</p>
        {payload.isSolutionView && <WorkedAnswer>
            <p>Integrating the rate in {rateSituation(data).rateUnit} over hours gives a signed change in {unit}.
                The positive contribution adds {calculusValue(positive)} {unit} and the negative contribution adds
                {' '}{calculusValue(negative)} {unit}, which reduces the amount. {direction}</p>
            <p>The integral gives the final amount when the initial amount is zero. Otherwise add the initial amount.
                Here {data.initialStock} + ({net}) = <strong>{calculusValue(data.finalStock)} {unit}</strong>.</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}

export const MeaningOfAccumulation = withConfig(MeaningOfAccumulationViewSchema, MeaningOfAccumulationCore);
let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        if (!root) root = createRoot(container);
        root.render(<MeaningOfAccumulation payload={payload} />);
    };
}
