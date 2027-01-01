import type {ReactNode} from 'react';
import {isDerivativeExpressionProblem, type DerivativeTerm, type ElementaryFunction} from '../../../types/derivative-expression-problems.ts';
import {ViewValidationError} from '../../helpers/validation.ts';
import {Polynomial, signedInteger} from './polynomial-operation-display.tsx';

export function requireDerivativeExpression(viewId: string, value: unknown) {
    if (!isDerivativeExpressionProblem(value)) throw new ViewValidationError(viewId, 'Expected a validated derivative expression.');
    return value;
}

export function Domain({excludedInput}: {excludedInput: number | null}) {
    return excludedInput === null ? <>all real <i>x</i></> : <>real <i>x</i> with <i>x</i> ≠ {signedInteger(excludedInput)}</>;
}

export function ElementaryFormula({rule, symbol = 'x', argument}: {rule: ElementaryFunction; symbol?: string; argument?: ReactNode}) {
    if (rule.kind === 'affine') return <Polynomial values={[rule.intercept, rule.slope]} symbol={symbol} />;
    if (rule.kind === 'power' && rule.exponent === 0) return <>{signedInteger(rule.coefficient)}</>;
    const variable = argument === undefined ? <i>{symbol}</i> : <>({argument})</>;
    const magnitude = Math.abs(rule.coefficient);
    const coefficient = rule.coefficient < 0 ? magnitude === 1 ? '−' : signedInteger(rule.coefficient) : magnitude === 1 ? '' : magnitude;
    return <>{coefficient}{rule.kind === 'power'
        ? <>{variable}{rule.exponent !== 1 && <sup>{signedInteger(rule.exponent)}</sup>}</>
        : rule.kind === 'exponential'
            ? <>{rule.base}<sup>{argument ?? variable}</sup></>
            : <>{rule.function}({argument ?? variable})</>}</>;
}

export function DerivativeFormula({term, symbol = 'x', argument}: {term: DerivativeTerm; symbol?: string; argument?: ReactNode}) {
    return <><ElementaryFormula rule={term.rule} symbol={symbol} argument={argument} />{term.logFactor !== undefined && <> · ln({term.logFactor})</>}</>;
}

export function SignedFormulaSum({left, right, weights}: {
    left: ReactNode; right: ReactNode; weights: readonly [number, number];
}) {
    const [a, b] = weights;
    return <>{signedInteger(a)}({left}) {b < 0 ? '−' : '+'} {Math.abs(b)}({right})</>;
}
