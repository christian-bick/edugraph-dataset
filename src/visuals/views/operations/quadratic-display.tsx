import type {ReactNode} from 'react';
import type {QuadraticEquationProblem, SignedRational} from '../../../types/problems.ts';
import type {QuadraticRadical} from '../../../types/quadratic-equation-problems.ts';
import {isQuadraticEquationProblem} from '../../../types/problem-guards/quadratic-equation.ts';
import {validateProblemData, ViewValidationError} from '../../helpers/validation.ts';
import {factorText, Polynomial, signedInteger} from './polynomial-operation-display.tsx';

export type QuadraticProps = {data: QuadraticEquationProblem; answer: boolean};

export function validateQuadratic(id: string, data: QuadraticEquationProblem) {
    validateProblemData(id, data, ['a', 'b', 'c', 'symbol', 'general', 'discriminant', 'square', 'roots', 'givenForm']);
    if (!isQuadraticEquationProblem(data)) throw new ViewValidationError(id, 'Expected a consistent quadratic, discriminant, square form and exact roots.');
}

export const scalar = (r: SignedRational, sign = 1): string => signedInteger(sign * r.numerator)
    + (r.denominator === 1 ? '' : '/' + r.denominator);
const magnitude = (r: SignedRational) => scalar(r, r.numerator < 0 ? -1 : 1);
export const squared = (x: string, h: SignedRational) => h.numerator === 0 ? x + '²'
    : '(' + x + (h.numerator < 0 ? ' + ' : ' − ') + magnitude(h) + ')²';
export const linearFactor = (x: string, r: SignedRational) => r.numerator === 0 ? x
    : '(' + x + (r.numerator < 0 ? ' + ' : ' − ') + magnitude(r) + ')';
export const leading = (a: number) => a === 1 ? '' : a === -1 ? '−' : signedInteger(a);

function radius(offset: QuadraticRadical): string {
    if (offset.radicand === 1) return scalar(offset.coefficient);
    const {numerator, denominator} = offset.coefficient;
    return (numerator === 1 ? '' : String(numerator)) + '√' + offset.radicand
        + (denominator === 1 ? '' : '/' + denominator);
}

export function rationalRoots(data: QuadraticEquationProblem): readonly [SignedRational, SignedRational] {
    const {roots} = data;
    if (roots.kind === 'double-real') return [roots.value, roots.value];
    if (roots.rationalValues) return roots.rationalValues;
    throw new ViewValidationError('quadratic-method-solve', 'A rational factorization requires rational roots.');
}

export function rootEntries(data: QuadraticEquationProblem, rectangular = false): string[] {
    const {roots} = data;
    if (roots.kind === 'double-real') return [scalar(roots.value) + (rectangular ? ' + 0i' : '')];
    if (roots.rationalValues) return roots.rationalValues.map(r => scalar(r) + (rectangular ? ' + 0i' : ''));
    const nonreal = roots.kind === 'nonreal-pair';
    const offset = radius(roots.offset);
    const part = nonreal ? (offset === '1' ? '' : offset.includes('/') ? '(' + offset + ')' : offset) + 'i' : offset;
    return ['−', '+'].map(sign => {
        const value = roots.center.numerator === 0 ? (sign === '−' ? '−' : '') + part : scalar(roots.center) + ' ' + sign + ' ' + part;
        return rectangular && !nonreal ? '(' + value + ') + 0i' : value;
    });
}

export function factoredPolynomial(data: QuadraticEquationProblem): string {
    const [r, s] = rationalRoots(data);
    return leading(data.a) + linearFactor(data.symbol, r)
        + (r.numerator === s.numerator && r.denominator === s.denominator ? '²' : linearFactor(data.symbol, s));
}
export const factoredEquation = (data: QuadraticEquationProblem) => factoredPolynomial(data) + ' = 0';

export const standard = (data: QuadraticEquationProblem) => <><Polynomial values={[data.c, data.b, data.a]} symbol={data.symbol}/> = 0</>;

export function givenEquation(data: QuadraticEquationProblem): ReactNode {
    const {symbol: x, a, square, givenForm} = data;
    if (givenForm === 'bare-square') return x + '² = ' + signedInteger(-data.c);
    if (givenForm === 'scaled-square') return leading(a) + squared(x, square.h) + ' = ' + scalar(square.k, -1);
    if (givenForm === 'grouped-products') {
        const [r, s] = rationalRoots(data);
        const common = linearFactor(x, r), signed = a * s.numerator;
        const coefficient = magnitude({numerator: signed, denominator: s.denominator});
        return leading(a) + x + common + (signed < 0 ? ' + ' : ' − ') + (coefficient === '1' ? '' : coefficient) + common + ' = 0';
    }
    return standard(data);
}

export function normalizedLeft(data: QuadraticEquationProblem): string {
    const b = data.square.normalizedLinear, x = data.symbol;
    return x + '²' + (b.numerator === 0 ? '' : (b.numerator < 0 ? ' − ' : ' + ') + (magnitude(b) === '1' ? '' : magnitude(b)) + x);
}

export const discriminantWork = (data: QuadraticEquationProblem) =>
    factorText(data.b) + '² − 4 · ' + factorText(data.a) + ' · ' + factorText(data.c);

export const formulaWork = (data: QuadraticEquationProblem) => data.symbol + ' = (' + signedInteger(-data.b)
    + ' ± √(' + signedInteger(data.discriminant) + ')) / ' + factorText(2 * data.a);

export const Given = ({children}: {children: ReactNode}) => <p className="rounded-lg bg-slate-50 p-4 text-center font-serif text-2xl">{children}</p>;
export const Answer = ({children}: {children: ReactNode}) => <section data-role="solution" className="space-y-2 rounded-lg border border-emerald-200 bg-emerald-50 p-4">{children}</section>;
