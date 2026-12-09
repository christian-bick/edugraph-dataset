import type {AlgebraicScalar} from '../problems.ts';
import type {CalculatorEvaluation, ExponentialLogarithmProblem, LogModelEquation} from '../exponential-logarithm-problems.ts';
import {affineScalar, divideAffineScalars, equalAffineScalars, subtractAffineScalars} from './algebra-affine.ts';
import {isCanonicalSignedRational} from './signed-rational.ts';
import {isRecord, isSafeInteger} from './values.ts';

const q = (n: number) => affineScalar(BigInt(n), 1n);
const scalar = (v: AlgebraicScalar) => {
    if (v.denominator !== 1) return `(${v.numerator}/${v.denominator})`;
    return v.numerator < 0 ? `(${v.numerator})` : String(v.numerator);
};
const isPositive = (n: unknown): n is number => isSafeInteger(n) && n > 0;

/** The sampled powers have rational values; half-integer exponents use a rational-square base. */
export function exactExponentialValue(base: AlgebraicScalar, exponent: AlgebraicScalar): AlgebraicScalar {
    if (base.numerator <= 0 || base.numerator === base.denominator || exponent.denominator > 2 || Math.abs(exponent.numerator) > 12) {
        throw new RangeError('Expected a positive base other than one and an integer or half-integer exponent.');
    }
    const root = (value: number) => {
        const n = BigInt(value);
        if (exponent.denominator === 1) return n;
        const r = BigInt(Math.floor(Math.sqrt(value)));
        if (r * r !== n) throw new RangeError('A rational square root of the base is required.');
        return r;
    };
    const power = BigInt(Math.abs(exponent.numerator));
    const p = root(base.numerator) ** power, d = root(base.denominator) ** power;
    return exponent.numerator < 0 ? affineScalar(d, p) : affineScalar(p, d);
}

export function inverseSolve(base: AlgebraicScalar, exponent: AlgebraicScalar, unknown: 'exponent' | 'argument', multiplier: number, addend: number) {
    const argument = exactExponentialValue(base, exponent);
    const isolatedValue = unknown === 'exponent' ? exponent : argument;
    const solution = divideAffineScalars(subtractAffineScalars(isolatedValue, q(addend)), q(multiplier));
    return {base, exponent, argument, solve: {unknown, multiplier, addend, isolatedValue, solution}};
}

export function logarithmicModel(context: LogModelEquation['context'], base: LogModelEquation['base'], initial: number,
    exponentCoefficient: AlgebraicScalar, target: number, decimalPlaces: CalculatorEvaluation['decimalPlaces']): LogModelEquation {
    const ratio = affineScalar(BigInt(target), BigInt(initial));
    const argument = target / initial, c = exponentCoefficient.numerator / exponentCoefficient.denominator;
    const inverse = base === 'e' ? Math.log(argument) : base === 10 ? Math.log10(argument) : Math.log(argument) / Math.log(2);
    const time = inverse / c;
    const operand = `${target}/${initial}`;
    const logarithm = base === 'e' ? `ln(${operand})` : base === 10 ? `log(${operand})` : `(ln(${operand})/ln(2))`;
    const entry = `${logarithm}/${scalar(exponentCoefficient)}`;
    return {context, base, initial, exponentCoefficient, target, ratio, minimumTime: 0,
        timeUnit: context === 'signal-power' ? 'minutes' : 'hours',
        calculator: {entry, display: time.toPrecision(10), decimalPlaces, rounded: time.toFixed(decimalPlaces), angleMode: null}};
}

function valid(value: unknown): value is ExponentialLogarithmProblem {
    if (!isRecord(value) || !isCanonicalSignedRational(value.base) || !isCanonicalSignedRational(value.exponent)
        || !isCanonicalSignedRational(value.argument) || !isRecord(value.solve) || !isRecord(value.model)) return false;
    const s = value.solve;
    if ((s.unknown !== 'exponent' && s.unknown !== 'argument') || !isSafeInteger(s.multiplier) || s.multiplier === 0 || !isSafeInteger(s.addend)
        || !isCanonicalSignedRational(s.solution) || !isCanonicalSignedRational(s.isolatedValue)) return false;
    const w = inverseSolve(value.base, value.exponent, s.unknown, s.multiplier, s.addend);
    if (!equalAffineScalars(w.argument, value.argument) || !equalAffineScalars(w.solve.solution, s.solution) || !equalAffineScalars(w.solve.isolatedValue, s.isolatedValue)) return false;
    const m = value.model, calc = m.calculator;
    if ((m.context !== 'signal-power' && m.context !== 'water-volume') || (m.base !== 2 && m.base !== 10 && m.base !== 'e')
        || !isPositive(m.initial) || !isPositive(m.target) || !isCanonicalSignedRational(m.exponentCoefficient) || m.exponentCoefficient.numerator === 0
        || m.target === m.initial || (m.target > m.initial) !== (m.exponentCoefficient.numerator > 0)
        || !isCanonicalSignedRational(m.ratio) || !isRecord(calc) || (calc.decimalPlaces !== 1 && calc.decimalPlaces !== 2 && calc.decimalPlaces !== 3)) return false;
    const expected = logarithmicModel(m.context, m.base, m.initial, m.exponentCoefficient, m.target, calc.decimalPlaces);
    return equalAffineScalars(expected.ratio, m.ratio) && m.minimumTime === 0 && m.timeUnit === expected.timeUnit && calc.angleMode === null
        && calc.entry === expected.calculator.entry && calc.display === expected.calculator.display && calc.rounded === expected.calculator.rounded;
}

export function isExponentialLogarithm(value: unknown): value is ExponentialLogarithmProblem {
    try { return valid(value); }
    catch (error) {
        if (error instanceof RangeError) return false;
        throw error;
    }
}
