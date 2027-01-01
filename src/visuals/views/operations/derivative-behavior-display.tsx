import {Fragment, type ReactNode} from 'react';
import {isDerivativeBehaviorProblem, type DerivativeBehaviorTask, type DerivativeInterval} from '../../../types/derivative-behavior-problems.ts';
import type {DerivativeBehaviorProblem} from '../../../types/problems.ts';
import {ViewValidationError} from '../../helpers/validation.ts';
import {Polynomial, signedInteger} from './polynomial-operation-display.tsx';

export function requireDerivativeBehavior(viewId: string, value: unknown, task: DerivativeBehaviorTask): DerivativeBehaviorProblem {
    if (!isDerivativeBehaviorProblem(value) || value.task !== task) {
        throw new ViewValidationError(viewId, 'Expected the validated derivative sign and critical-point evidence for this task.');
    }
    return value;
}

const intervalText = ({start, end}: DerivativeInterval) =>
    `(${start === null ? '−∞' : signedInteger(start)}, ${end === null ? '∞' : signedInteger(end)})`;

export function BehaviorRules({data}: {data: DerivativeBehaviorProblem}) {
    return <div className="space-y-1 rounded bg-slate-50 p-3 font-serif text-xl">
        <p>f(x) = <Polynomial values={data.coefficients} symbol="x" /></p>
        <p>f′(x) = {signedInteger(data.derivative.scale)}{data.derivative.factors.map(({root, multiplicity}) => <Fragment key={root}>
            {root === 0 ? <i>x</i> : <>(<i>x</i> {root < 0 ? '+' : '−'} {Math.abs(root)})</>}
            {multiplicity === 2 && <sup>2</sup>}
        </Fragment>)}</p>
    </div>;
}

export function BehaviorTable({headers, rows}: {headers: readonly string[]; rows: readonly (readonly ReactNode[])[]}) {
    return <table className="w-full border-collapse text-center text-base tabular-nums">
        <thead className="border-b border-slate-400">
            <tr>{headers.map(header => <th className="px-2 py-1" key={header} scope="col">{header}</th>)}</tr>
        </thead>
        <tbody className="divide-y divide-slate-200">
            {rows.map((row, i) => <tr key={i}>{row.map((cell, j) => <td className="px-2 py-1" key={j}>{cell}</td>)}</tr>)}
        </tbody>
    </table>;
}

export function SignEvidence({data}: {data: DerivativeBehaviorProblem}) {
    return <>
        <p>Set each factor equal to zero. The derivative vanishes at {data.critical.map(({input}) => signedInteger(input)).join(' and ')}.
            Each linear factor is negative to the left of its zero and positive to the right. A squared factor is positive away from its zero. Combine those signs with the leading coefficient.</p>
        <BehaviorTable headers={['Open interval', 'Sign of f′', 'Behavior of f']} rows={data.intervals.map(interval =>
            [intervalText(interval), interval.sign === 1 ? '+' : '−', interval.sign === 1 ? 'Increasing' : 'Decreasing'])} />
    </>;
}

export function MonotonicRuns({data}: {data: DerivativeBehaviorProblem}) {
    const stationary = data.critical.find(point => point.type === 'neither');
    return <>
        <p>The squared factor stays positive on either side of its zero at x = {signedInteger(stationary!.input)}.
            The derivative keeps its sign through that isolated zero, so the adjacent intervals join.</p>
        <p>{data.monotonicRuns.map(run => `${run.sign === 1 ? 'Increasing' : 'Decreasing'} on ${intervalText(run)}`).join('. ')}.</p>
    </>;
}

export function LocalExtrema({data}: {data: DerivativeBehaviorProblem}) {
    return <ul className="list-disc space-y-1 pl-6">{data.critical.map(({input, output, type}) => <li key={input}>
        {type === 'neither'
            ? <>At x = {signedInteger(input)}, f′ has the same sign on both sides, so this stationary point is neither a maximum nor a minimum.</>
            : <>The derivative changes from {type === 'maximum' ? 'positive to negative' : 'negative to positive'} at x = {signedInteger(input)}.
                The local {type} is f({signedInteger(input)}) = {signedInteger(output)}.</>}
    </li>)}</ul>;
}

export function ClosedExtrema({data}: {data: NonNullable<DerivativeBehaviorProblem['closed']>}) {
    return <>
        <p>Evaluate f at the three interior critical inputs and at both endpoints.</p>
        <BehaviorTable headers={['Candidate x', 'f(x)', 'Source']} rows={data.candidates.map(({input, output}, index) =>
            [signedInteger(input), signedInteger(output), index === 0 ? 'Left endpoint'
                : index === data.candidates.length - 1 ? 'Right endpoint' : 'f′(x) = 0'])} />
        <p>Absolute minimum: {signedInteger(data.minimum)} at x = {data.minimumInputs.map(signedInteger).join(' and ')}.</p>
        <p>Absolute maximum: {signedInteger(data.maximum)} at x = {data.maximumInputs.map(signedInteger).join(' and ')}.</p>
    </>;
}
