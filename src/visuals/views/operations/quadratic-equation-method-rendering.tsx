import type {PolynomialSide} from '../../../types/equation-method-problems.ts';
import {equationNumber} from './linear-equation-method-rendering.tsx';
import {polynomialText} from './equation-polynomial-input.ts';

export function PolynomialEquationPremise({sides}: {sides: readonly [PolynomialSide, PolynomialSide]}) {
    return <p className="rounded-lg bg-slate-100 px-4 py-2 text-center font-serif text-2xl" data-role="given-quadratic-equation">
        {polynomialText(sides[0])} = {polynomialText(sides[1])}
    </p>;
}

export function QuadraticSubstitution({sides, x, y}: {sides: readonly [PolynomialSide, PolynomialSide]; x: number; y: number}) {
    const value = `(${equationNumber(x)})`, result = equationNumber(y);
    const right = polynomialText(sides[1], value);
    return <p className="font-mono" data-role="quadratic-substitution">
        <span className="font-sans">At <i>x</i> = {equationNumber(x)},</span> {polynomialText(sides[0], value)} = {result}
        {right !== result && ` = ${right}`}
    </p>;
}
