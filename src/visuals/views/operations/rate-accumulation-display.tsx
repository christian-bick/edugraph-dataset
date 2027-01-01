import {calculusFraction} from '../../../types/calculus-affine.ts';
import type {RateAccumulationProblem} from '../../../types/rate-accumulation-problems.ts';
import {affineCalculusText, CalculusLinePlot, calculusValue, SignedRateFill} from './calculus-display.tsx';
import {signedInteger} from './polynomial-operation-display.tsx';

const situations = {
    tank: {stock: 'water in a tank', unit: 'L', rateUnit: 'L/h'},
    hopper: {stock: 'material in a hopper', unit: 'kg', rateUnit: 'kg/h'}
} as const;

export function rateSituation(data: RateAccumulationProblem) {
    return situations[data.scenario];
}

export function RatePremise({data, showRule}: {data: RateAccumulationProblem; showRule: boolean}) {
    const {stock, unit, rateUnit} = rateSituation(data);
    const [start, end] = data.interval;
    return <>
        <p>Track the {stock} from t = {start} h to t = {end} h. At t = {start} h, the amount is {data.initialStock} {unit}.
            A positive rate adds to the amount, and a negative rate removes from it.</p>
        {showRule && <p className="font-serif text-xl">Rate r(t) = {affineCalculusText(data.rule, 't')} {rateUnit}</p>}
    </>;
}

export function RateSignGraph({data}: {data: RateAccumulationProblem}) {
    const [from, to] = data.interval;
    return <CalculusLinePlot rule={data.rule} interval={data.interval} xLabel="Time t (h)" yLabel={`Rate (${rateSituation(data).rateUnit})`}
        annotations={axes => <SignedRateFill rule={data.rule} from={from} to={to} axes={axes} />} />;
}

export function primitiveText(data: RateAccumulationProblem) {
    const {slope, intercept} = data.rule;
    const coefficient = calculusFraction(slope, 2);
    const squared = coefficient.denominator === 1 ? signedInteger(coefficient.numerator) : `(${calculusValue(coefficient)})`;
    const linear = intercept === 0 ? '' : ` ${intercept > 0 ? '+' : '−'} ${Math.abs(intercept)}t`;
    return `${squared}t²${linear}`;
}
