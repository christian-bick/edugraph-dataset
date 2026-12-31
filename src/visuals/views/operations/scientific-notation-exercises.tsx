import type {ReactNode} from 'react';
import type {ScientificValue} from '../../../types/scientific-notation-problems.ts';
import type {
    ScientificMeasurementProblem, ScientificNotationArithmeticProblem, ScientificNotationQuantitiesProblem
} from '../../../types/problems.ts';
import {ViewValidationError} from '../../helpers/validation.ts';

function PowerOfTen({exponent}: {exponent: number}) {
    return <span>10<sup>{exponent < 0 ? `−${-exponent}` : exponent}</sup></span>;
}

export function ScientificValueDisplay({number}: {number: ScientificValue}) {
    return <span className="whitespace-nowrap">{number.coefficient} × <PowerOfTen exponent={number.exponent}/></span>;
}

export function ScientificExercise({prompt, givens, work}: {prompt: string; givens: ReactNode; work?: ReactNode}) {
    return <article className="w-[720px] space-y-4 rounded-2xl bg-white p-6 font-sans text-slate-800">
        <p className="text-xl font-semibold leading-snug">{prompt}</p>
        <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-4 text-lg">{givens}</div>
        {work && <div className="space-y-2 rounded-xl border border-emerald-500 bg-emerald-50 p-4 text-lg">{work}</div>}
    </article>;
}

type QuantityProps = {data: ScientificNotationQuantitiesProblem; answer: boolean};

export function ScientificMagnitudeTask({data, answer}: QuantityProps) {
    if (data.kind !== 'scientific-magnitude') {
        throw new ViewValidationError('scientific-magnitude-estimation', 'Expected a quantity and its one-digit estimate.');
    }
    return <ScientificExercise prompt="Round the measurement to one significant digit and write the result in scientific notation."
        givens={<p className="text-3xl font-semibold tabular-nums">{data.raw}</p>}
        work={answer && <>
            <p>Round at the place of the first nonzero digit. Write the rounded value using one digit times a power of ten.</p>
            <p>{data.raw} ≈ <strong><ScientificValueDisplay number={data.estimate}/></strong></p>
        </>}/>;
}

export function ScientificFactorTask({data, answer}: QuantityProps) {
    if (data.kind !== 'scientific-factor') {
        throw new ViewValidationError('scientific-magnitude-factor', 'Expected two quantities and their estimated ratio.');
    }
    return <ScientificExercise
        prompt="Estimate each measurement using one significant digit in scientific notation. Approximately how many times as large is the first measurement as the second?"
        givens={<><p>First measurement in meters: <strong>{data.leftRaw}</strong></p><p>Second measurement in meters: <strong>{data.rightRaw}</strong></p>
            <p>Approximate the ratio {data.leftRaw} ÷ {data.rightRaw}.</p></>}
        work={answer && <>
            <p>First ≈ <ScientificValueDisplay number={data.left}/> m. Second ≈ <ScientificValueDisplay number={data.right}/> m.</p>
            <p>Divide the coefficients and subtract the exponents. The units cancel.</p>
            <p>({data.left.coefficient} ÷ {data.right.coefficient}) × <PowerOfTen exponent={data.left.exponent - data.right.exponent}/>
                {' = '}<ScientificValueDisplay number={data.factor}/>.</p>
            <p>The first measurement is about <strong>{data.factor.decimal} times as large</strong>.</p>
        </>}/>;
}

export function ScientificCalculatorTask({data, answer}: QuantityProps) {
    if (data.kind !== 'scientific-calculator') {
        throw new ViewValidationError('scientific-calculator-interpretation', 'Expected an exact calculator result.');
    }
    const {value} = data;
    const signedExponent = value.exponent < 0 ? `−${-value.exponent}` : `+${value.exponent}`;
    return <ScientificExercise prompt="What power of 10 does the E part encode? Explain how that power scales the coefficient, then write the ordinary decimal value."
        givens={<figure className="max-w-[360px] rounded-xl border-4 border-slate-800 bg-lime-100 p-4 text-right">
            <figcaption className="text-sm font-bold text-slate-600">Calculator result</figcaption>
            <div className="font-mono text-3xl font-semibold tabular-nums">{value.coefficient}E{signedExponent}</div>
        </figure>}
        work={answer && <>
            <p>E{signedExponent} means “multiply by 10 raised to {value.exponent}.” The coefficient is {value.coefficient}.</p>
            <p>Shift the decimal point {Math.abs(value.exponent)} places {value.exponent < 0 ? 'left' : 'right'}.</p>
            <p><ScientificValueDisplay number={value}/> = <strong>{value.decimal}</strong></p>
        </>}/>;
}

export function ScientificCalculationTask({data, answer, mixed}: {
    data: ScientificNotationArithmeticProblem;
    answer: boolean;
    mixed: boolean;
}) {
    const {operation, left, right, result, alignedRightCoefficient} = data;
    if (data.kind !== 'scientific-notation-arithmetic' || mixed && !/^\d*\.\d*[1-9]\d*$/.test(left.decimal)) {
        throw new ViewValidationError('scientific-notation-calculation', 'Expected a scientific calculation with the requested input format.');
    }
    const align = operation === '+' || operation === '−';
    const exponent = align ? left.exponent : operation === '×'
        ? left.exponent + right.exponent : left.exponent - right.exponent;
    return <ScientificExercise prompt="Calculate the result. Give your answer in normalized scientific notation."
        givens={<p className="text-2xl">
            {mixed ? left.decimal : <>(<ScientificValueDisplay number={left}/>)</>}
            {' '}{operation}{' '}(<ScientificValueDisplay number={right}/>)
        </p>}
        work={answer && <>
            {mixed && <p>Rewrite {left.decimal} as <ScientificValueDisplay number={left}/>.</p>}
            <p>{align
                ? <>Rewrite the second input as {alignedRightCoefficient} × <PowerOfTen exponent={left.exponent}/> to use a common power of ten.</>
                : operation === '×' ? 'Multiply the coefficients and add the powers’ exponents.' : 'Divide the coefficients and subtract the powers’ exponents.'}</p>
            <p>({left.coefficient} {operation} {align ? alignedRightCoefficient : right.coefficient}) × <PowerOfTen exponent={exponent}/>
                {' = '}<strong><ScientificValueDisplay number={result}/></strong>.</p>
        </>}/>;
}

export function ScientificMeasurementTask({data, answer}: {data: ScientificMeasurementProblem; answer: boolean}) {
    if (data.kind !== 'scientific-measurement') {
        throw new ViewValidationError('scientific-measurement-unit-selection', 'Expected the same physical measurement in three units.');
    }
    const small = data.metres.exponent < 0;
    const unit = small ? 'mm' : 'km';
    const target = small ? data.millimetres : data.kilometres;
    return <ScientificExercise prompt="Choose a unit that expresses the rate with a numerical value from 1 to 10. Justify the unit and give the converted rate in scientific notation."
        givens={<>
            <p>Measured {data.context}: <strong>{data.metres.decimal} m/year</strong></p>
            <p>Possible units: millimeters, meters or kilometers per year. Use an explicit power of ten, including 10⁰ when appropriate.</p>
        </>}
        work={answer && <>
            <p>{small ? 'Each meter is 1,000 millimeters. Multiply the numerical value by 1,000.' :
                'Each kilometer is 1,000 meters. Divide the numerical value by 1,000.'}</p>
            <p><ScientificValueDisplay number={data.metres}/> m/year = <ScientificValueDisplay number={target}/> {unit}/year.</p>
            <p>This unit gives {target.coefficient} {unit} per year, a value within the requested interval.</p>
        </>}/>;
}
