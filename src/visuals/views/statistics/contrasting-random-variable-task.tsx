import type {ContrastingRandomVariablesProblem} from '../../../types/contrasting-random-variables.ts';
import {contrastingVariableValues} from '../../../types/problem-guards/contrasting-random-variables.ts';
import {ExerciseCard, WorkedAnswer} from '../quantitative-display.tsx';

const scenarios = {
    length: {quantity: 'the length of a cut strip', unit: 'cm', event: 'A device cuts a strip to a selected length.'},
    volume: {quantity: 'the volume dispensed into a container', unit: 'L', event: 'A dispenser delivers a selected volume of water.'},
    duration: {quantity: 'the duration of a timer run', unit: 's', event: 'A timer runs for a selected duration.'}
} as const;
const decimal = (n: number) => (n / 10).toFixed(1);
const precise = (n: number) => (n / 100).toFixed(2);
const card = 'space-y-2 rounded-lg bg-slate-100 p-3';

export function ClassifyRandomVariablesTask({data, solved, continuousFirst}: {data: ContrastingRandomVariablesProblem;
    solved: boolean; continuousFirst: boolean}) {
    const {quantity, unit, event} = scenarios[data.quantity];
    const {presetsTenths, recordedTenths, focusTenths, continuousLowerHundredths, continuousUpperHundredths,
        focusLowerHundredths, focusUpperHundredths} = contrastingVariableValues(data);
    const displayedValue = decimal(focusTenths);
    const models = continuousFirst ? ['interval', 'preset'] as const : ['preset', 'interval'] as const;
    const presetName = continuousFirst ? 'B' : 'A';
    const intervalName = continuousFirst ? 'A' : 'B';
    return <ExerciseCard title="Classify the underlying random quantities">
        <p>{event} Two models describe how it selects the value. In both, the display rounds the result to the nearest 0.1 {unit}.
            Halfway values round up.</p>
        <div className="grid gap-3 md:grid-cols-2" data-role="random-variable-models">
            {models.map((model, index) => <section className={card} key={model}>
                <h2 className="font-semibold">Model {index === 0 ? 'A' : 'B'}</h2>
                {model === 'preset' ? <p>The device chooses from these equally likely presets.
                    {' '}<strong>{presetsTenths.map(decimal).join(', ')} {unit}</strong></p>
                    : <p>The device chooses a value uniformly from <strong>{precise(continuousLowerHundredths)} {unit}</strong> up to
                        {' '}<strong>{precise(continuousUpperHundredths)} {unit}</strong>, excluding the upper endpoint.</p>}
            </section>)}
        </div>
        <table className="w-full border-collapse text-center text-base tabular-nums" data-role="rounded-variable-readouts">
            <caption className="pb-1 text-left font-semibold">One possible display log for each model ({unit})</caption>
            <tbody>{['A', 'B'].map(model => <tr key={model}>
                <th scope="row" className="border border-slate-300 bg-slate-100 p-1">Model {model}</th>
                {recordedTenths.map((value, i) => <td className="border border-slate-300 p-1" key={i}>{decimal(value)}</td>)}
            </tr>)}</tbody>
        </table>
        <p>Identify the random quantity before rounding and classify each model. Determine the probability of an exact value of
            {' '}<strong>{displayedValue} {unit}</strong> in each model. Why can both display the same log?</p>
        {solved && <WorkedAnswer>
            <p>The random variable is <strong>{quantity}</strong> before rounding.</p>
            <p data-role="discrete-classification"><strong>Model {presetName} is discrete.</strong> It has {data.presetCount} possible exact values.
                Each preset has probability 1/{data.presetCount}, so the exact value {displayedValue} {unit} has probability 1/{data.presetCount}.</p>
            <p data-role="continuous-classification"><strong>Model {intervalName} is continuous.</strong> An interval of positive length inside its support
                can have positive probability. The exact value {displayedValue} {unit} is a single point with probability zero.</p>
            <p data-role="rounding-interval">In the continuous model, every exact value from <strong>{precise(focusLowerHundredths)} {unit}</strong> up to
                {' '}<strong>{precise(focusUpperHundredths)} {unit}</strong>, excluding the upper endpoint, displays as {displayedValue} {unit}.
                The bin has width 0.1 {unit} out of {decimal(data.presetCount)} {unit}, so that display also has probability 1/{data.presetCount}.</p>
            <p>All display bins have the same width. Both models give the same possible readings with the same probabilities, so the recorded precision alone cannot identify the original model.</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}
