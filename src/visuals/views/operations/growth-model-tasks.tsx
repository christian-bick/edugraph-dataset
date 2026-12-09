import type {GrowthModelProblem} from '../../../types/problems.ts';
import {ExerciseCard, WorkedAnswer} from '../quantitative-display.tsx';

type Props = {data: GrowthModelProblem; answer: boolean};

export const growthQuantities = {
    'water-capacity': {quantity: 'Water in a tank', unit: 'liters', time: 'hour'},
    'account-balance': {quantity: 'Account balance', unit: 'dollars', time: 'month'},
    'material-stock': {quantity: 'Material in a silo', unit: 'kilograms', time: 'day'}
} as const;

export function EqualIntervalGrowthProofTask({data, answer}: Props) {
    const additive = data.family === 'affine';
    return <ExerciseCard title={additive ? 'Prove the equal-difference law' : 'Prove the equal-factor law'}>
        {additive ? <>
            <p>Let f(x) = mx + c for real x. Choose any real x and the same positive interval length h.</p>
            <p>Derive f(x+h) − f(x) and explain why it depends on h but is independent of the starting input.</p>
            {answer && <WorkedAnswer>
                <p>f(x+h) − f(x) = m(x+h) + c − (mx+c) = mx + mh + c − mx − c = mh.</p>
                <p>Both x terms cancel, so the change is the slope times the interval length for every starting input.</p>
            </WorkedAnswer>}
        </> : <>
            <p>Let g(x) = ab<sup>x</sup> with a &gt; 0 and b &gt; 0, b ≠ 1.
                Choose any real x and the same positive interval length h.</p>
            <p>Find the factor carrying g(x) to g(x+h). Derive it and explain why it is independent of the starting input.</p>
            {answer && <WorkedAnswer>
                <p>g(x+h) = ab<sup>x+h</sup> = ab<sup>x</sup>b<sup>h</sup> = b<sup>h</sup>g(x).</p>
                <p>The exponent addition law separates the increase h from the original exponent x.
                    The multiplier b<sup>h</sup> therefore applies to every starting input.</p>
            </WorkedAnswer>}
        </>}
    </ExerciseCard>;
}

export function GrowthSituationClassificationTask({data, answer}: Props) {
    const {quantity, unit, time} = growthQuantities[data.context];
    const {initial, difference} = data.affine;
    const percent = data.exponential.percent;
    const signedChange = (n: number) => n < 0 ? 'decreases' : 'increases';
    const sentences = {
        'fixed-amount': `Each ${time}, the amount ${signedChange(difference)} by ${Math.abs(difference)} ${unit}.`,
        'current-percent': `Each ${time}, the amount ${signedChange(percent)} by ${Math.abs(percent)}% of its amount at the start of that ${time}.`,
        'original-percent': `Each ${time}, the amount ${signedChange(percent)} by ${Math.abs(percent)}% of the original ${initial} ${unit}.`
    };
    const additive = data.family === 'affine';
    const options = additive ? data.classificationOrder.filter(option => option !== 'original-percent') : data.classificationOrder;
    const valid = additive ? 'fixed-amount' : 'current-percent';
    return <ExerciseCard title={additive ? 'Recognize a constant additive rate' : 'Recognize a constant percent change'}>
        <p>Each model describes {quantity.toLowerCase()} and starts at {initial} {unit}.</p>
        <ol className="list-decimal space-y-2 pl-6">{options.map(option => <li key={option}>{sentences[option]}</li>)}</ol>
        <p>Which model changes by {additive ? <>the same number of {unit} each {time}</> :
            <>the same percent of its current amount each {time}</>}? Explain what stays fixed.</p>
        {answer && <WorkedAnswer>
            <p>Model {options.indexOf(valid) + 1}.</p>
            <p>{additive ? `Every ${time} adds the same signed change, ${difference} ${unit}.`
                : `Every ${time} multiplies the preceding amount by ${data.exponential.factor}. Taking a percent of the original amount adds the same number each period.`}</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}

export function GrowthParameterInterpretationTask({data, answer}: Props) {
    const {quantity, unit, time} = growthQuantities[data.context];
    const {initial, factor, percent} = data.exponential;
    return <ExerciseCard title="Interpret the parameters of the exponential model">
        <p>{quantity} is modeled in {unit} by A(t) = {initial} · {factor}<sup>t</sup>,
            where t measures the number of {time}s since the start.</p>
        <p>What do {initial} and {factor} mean in this situation? State the value at t = 0 and describe the percent change per {time}.</p>
        {answer && <WorkedAnswer>
            <p>A(0) = {initial} {unit}. That is the initial amount.</p>
            <p>After one more {time}, the amount is {factor} times its previous value, so it
                {' '}{percent < 0 ? 'decreases' : 'increases'} by {Math.abs(percent)}% per {time}.</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}
