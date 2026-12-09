import type {ReactNode} from 'react';
import type {ExponentialLogarithmProblem, AlgebraicScalar} from '../../../types/problems.ts';
import type {LogModelEquation} from '../../../types/exponential-logarithm-problems.ts';
import {isExponentialLogarithm} from '../../../types/problem-guards/exponential-logarithm.ts';
import {validateProblemData, ViewValidationError} from '../../helpers/validation.ts';
import {ExerciseCard, WorkedAnswer} from '../quantitative-display.tsx';
import {CalculatorWorksheet} from './calculator-worksheet.tsx';
import {exactNumericValue} from './numerical-power-expression-format.tsx';
import {Polynomial} from './polynomial-operation-display.tsx';

type Props = {data: ExponentialLogarithmProblem; answer: boolean};
const q = (value: AlgebraicScalar) => exactNumericValue(value).replace('-', '−');
const power = (base: ReactNode, exponent: ReactNode) => <span className="whitespace-nowrap">{base}<sup>{exponent}</sup></span>;
const log = (base: ReactNode, argument: ReactNode) => <span className="whitespace-nowrap">log<sub>{base}</sub>({argument})</span>;
const inverse = (base: LogModelEquation['base'], argument: ReactNode) => base === 'e' ? <>ln({argument})</> : log(base, argument);
const fraction = (a: ReactNode, b: ReactNode) => <span className="mx-1 inline-flex flex-col items-center align-middle leading-tight">
    <span className="w-full border-b border-current px-1 text-center">{a}</span><span className="px-1">{b}</span></span>;
const baseText = (b: AlgebraicScalar) => b.denominator === 1 ? q(b) : `(${q(b)})`;
const math = (expression: ReactNode) => <p className="rounded-lg bg-slate-100 p-3 text-center font-serif text-2xl">{expression}</p>;
function validate(viewId: string, data: ExponentialLogarithmProblem) {
    validateProblemData(viewId,data,['base','exponent','argument','solve','model']);
    if (!isExponentialLogarithm(data)) throw new ViewValidationError(viewId, 'The inverse equations, original solution and calculator evidence must agree.');
}

export function ExplainExponentialLogInverse({data, answer}: Props) {
    validate('explain-exponential-log-inverse',data);
    const b = baseText(data.base), e = q(data.exponent), y = q(data.argument);
    const decreasing = data.base.numerator < data.base.denominator;
    return <ExerciseCard title="Explain how the functions undo each other">
        {math(<>{power(b,e)} = {y} <span className="mx-3">⇔</span> {log(q(data.base),y)} = {e}</>)}
        <p>How do the input and output change places? Explain why either statement implies the other, and give the real domains of the two functions.</p>
        {answer && <WorkedAnswer><p>The exponential takes {e} to {y}. The logarithm takes {y} back to {e}, the unique exponent that produces {y}.</p>
            <p>The base {q(data.base)} is positive and differs from 1. Its exponential is strictly {decreasing ? 'decreasing' : 'increasing'} on all real exponents and takes every positive value exactly once.</p>
            <p>For every real u, {log(q(data.base),power(b,'u'))} = u. For every v &gt; 0, {power(b,log(q(data.base),'v'))} = v. The exponential’s range is exactly the logarithm’s domain.</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}

export function SolveExponentialLogInverse({data, answer}: Props) {
    validate('solve-exponential-log-inverse',data);
    const {solve: s} = data, b = baseText(data.base), e = q(data.exponent), arg = q(data.argument);
    const term = <Polynomial values={[s.addend,s.multiplier]} symbol="x"/>, isPower = s.unknown === 'exponent';
    const original = isPower ? <>{power(b,term)} = {arg}</> : <>{log(q(data.base),term)} = {e}</>;
    const inverseStep = isPower ? <>{term} = {log(q(data.base),arg)} = {e}</> : <>{term} = {power(b,e)} = {arg}</>;
    return <ExerciseCard title="Solve using the inverse relationship">
        {math(original)}<p>Choose the exponential or logarithmic form that isolates the unknown. Solve for x and check the result in the original equation.</p>
        {answer && <WorkedAnswer><p>Rewriting in {isPower ? 'logarithmic' : 'exponential'} form gives {inverseStep}.</p>
            {(s.multiplier !== 1 || s.addend !== 0) && <p>Subtract ({s.addend}) and divide by {s.multiplier}: x = {fraction(<>{q(s.isolatedValue)} − ({s.addend})</>,s.multiplier)} = {q(s.solution)}.</p>}
            <p><strong>x = {q(s.solution)}</strong>. Substitution gives {s.multiplier} · ({q(s.solution)}) {s.addend < 0 ? '−' : '+'} {Math.abs(s.addend)} = {q(s.isolatedValue)}.
                {' '}Then {isPower ? <>{power(b,e)} = {arg}</> : <>{log(q(data.base),arg)} = {e}</>} as required.</p>
            <p>The base {q(data.base)} is positive and differs from 1; the logarithm’s argument is {arg} &gt; 0.</p></WorkedAnswer>}
    </ExerciseCard>;
}

const symbol = (m: LogModelEquation) => m.context === 'signal-power' ? 'P' : 'V';
const unit = (m: LogModelEquation) => m.context === 'signal-power' ? 'mW' : 'L';
const timeExponent = (c: AlgebraicScalar) => c.denominator === 1 && c.numerator === 1 ? 't' :
    c.denominator === 1 && c.numerator === -1 ? '−t' : `(${q(c)})t`;
function ModelGiven({m}: {m: LogModelEquation}) {
    const what = m.context === 'signal-power' ? 'The power of a signal' : 'The volume of water in a tank';
    return <section className="space-y-2 rounded-lg bg-slate-100 p-3"><p>{what} is modeled in {unit(m)} by
        {' '}{symbol(m)}(t) = {m.initial} · {power(m.base,timeExponent(m.exponentCoefficient))}, where t ≥ 0 is elapsed time in {m.timeUnit}.</p>
        <p>The target is {m.target} {unit(m)}.</p></section>;
}
const exactTime = (m: LogModelEquation) => fraction(inverse(m.base, q(m.ratio)), q(m.exponentCoefficient));

export function ExponentialModelExactSolution({data, answer}: Props) {
    validate('exponential-model-exact-solution', data);
    const m = data.model;
    return <ExerciseCard title="Express the target time as a logarithm">
        <ModelGiven m={m}/><p>Isolate the exponential power and give the exact time at which the model reaches its target.</p>
        {answer && <WorkedAnswer><p>Set {m.initial} · {power(m.base,timeExponent(m.exponentCoefficient))} = {m.target}.
            Divide by {m.initial} to get {power(m.base,timeExponent(m.exponentCoefficient))} = {m.target}/{m.initial} = {q(m.ratio)}.</p>
            <p>Take the logarithm to base {m.base}: {timeExponent(m.exponentCoefficient)} = {inverse(m.base,q(m.ratio))}.</p>
            <p>Divide by {q(m.exponentCoefficient)}: <strong>t = {exactTime(m)} {m.timeUnit}</strong>.</p>
            <p>The ratio {q(m.ratio)} is positive. Its logarithm and the coefficient {q(m.exponentCoefficient)} have the same sign, so this time lies in the modeled domain.</p></WorkedAnswer>}
    </ExerciseCard>;
}

export function LogarithmicCalculatorEvaluation({data, answer}: Props) {
    validate('calculator-expression-evaluation',data);
    const m = data.model;
    return <CalculatorWorksheet given={<><ModelGiven m={m}/><p>The exact time is t = {exactTime(m)}.</p></>}
        evidence={m.calculator} quantity="elapsed time" unit={m.timeUnit} answer={answer}/>;
}
