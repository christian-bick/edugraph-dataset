import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {intervalRate, type PairedIntervalRatesProblem} from '../../../../types/paired-interval-rates.ts';
import {isPairedIntervalRatesProblem} from '../../../../types/problem-guards/paired-interval-rates.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {comparedRuleText, exactRateNumber, PairedRateDisplays, rateCell, rateContexts} from './displays.tsx';
import {type CompareChangingRatesViewConfig, CompareChangingRatesViewSchema} from './spec.ts';
import {IntervalRateWorkspace} from './workspace.tsx';
import '../../../../tailwind.css';

const VIEW_ID = 'compare-changing-rates';
type Payload = ViewRenderPayload<typeof VIEW_ID>;

function RateComparisonProof({data}: {data: PairedIntervalRatesProblem}) {
    const [a, b, c] = data.inputs, step = b - a;
    const rules = [data.linear, data.nonlinear] as const;
    const inverse = data.nonlinear.family === 'inverse';
    const {change, rate} = rateContexts[data.nonlinear.family];
    return <WorkedAnswer>
        <table className="w-full border-collapse text-center text-sm" data-role="interval-rate-proof">
            <thead className="bg-emerald-100"><tr>
                <th scope="col" className={rateCell}>Interval</th><th scope="col" className={rateCell}>A · change ÷ step</th>
                <th scope="col" className={rateCell}>B · change ÷ step</th>
            </tr></thead>
            <tbody>{([[a, b], [b, c]] as const).map(([start, end]) => <tr key={start}>
                <th scope="row" className={rateCell}>{start} to {end}</th>
                {rules.map((rule, index) => {
                    const work = intervalRate(rule, start, end);
                    return <td className={rateCell} key={index}>
                        {exactRateNumber(work.difference.result)} {change} ÷ {step} = {exactRateNumber(work.rate.result)} {rate}
                    </td>;
                })}
            </tr>)}</tbody>
        </table>
        <p>{inverse ? 'Model A predicts an equal drop in drain time over each equal increase in flow. Model B’s predicted time decreases by a smaller amount on the second interval.'
            : 'Cart A covers the same additional distance in each equal time interval. Cart B covers more distance in the second interval, so its average speed rises.'}</p>
    </WorkedAnswer>;
}

export function CompareChangingRatesCore({payload, config}: {payload: Payload; config: CompareChangingRatesViewConfig}) {
    const {problem: {data}, isSolutionView, seed} = payload;
    if (!isPairedIntervalRatesProblem(data)) throw new ViewValidationError(VIEW_ID, 'Expected one affine model and one exact nonlinear comparison across equal intervals.');
    const {inputs, linear, nonlinear} = data;
    const [a, b, c] = inputs;
    const context = rateContexts[nonlinear.family];
    const rules = [linear, nonlinear] as const;
    const digital = config.digital === true;
    return <ExerciseCard title="Compare how two quantities change">
        <p>{context.text}</p>
        <p>Compare the output changes and average rates from x = {a} to {b} and from x = {b} to {c}. Explain what the patterns mean.</p>
        {digital && <p><strong>A:</strong> y = {comparedRuleText(linear)}. <strong>B:</strong> y = {comparedRuleText(nonlinear)}.
            {' '}{isSolutionView ? `Plot both rules and use table step ${b - a} starting at ${a}.`
                : 'Enter both rules and choose a table step that displays both intervals.'}</p>}
        {digital && !isSolutionView ? <IntervalRateWorkspace key={seed} data={data} context={context} />
            : <PairedRateDisplays rules={rules} data={data} context={context} rows={inputs} />}
        {isSolutionView && <RateComparisonProof data={data} />}
    </ExerciseCard>;
}

const View = withConfig(CompareChangingRatesViewSchema, CompareChangingRatesCore);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: Payload) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload} />);
};
