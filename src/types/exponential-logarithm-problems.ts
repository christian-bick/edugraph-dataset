import type {AlgebraicScalar} from './problems.ts';

/** Evidence supplied by the problem family that owns the exact expression and evaluates it.
 * The calculator leaf can also project a future angle-sensitive expression with its proper mode. */
export type CalculatorEvaluation = Readonly<{
    entry: string; display: string; decimalPlaces: 1 | 2 | 3; rounded: string;
    angleMode: 'degrees' | 'radians' | null;
}>;

export type LogModelEquation = Readonly<{
    context: 'signal-power' | 'water-volume'; base: 2 | 10 | 'e';
    initial: number; exponentCoefficient: AlgebraicScalar; target: number;
    /** target/initial is positive, and the unique exact time is log_base(ratio)/exponentCoefficient. */
    ratio: AlgebraicScalar; minimumTime: 0; timeUnit: 'hours' | 'minutes'; calculator: CalculatorEvaluation;
}>;

export type ExponentialLogarithmProblem = Readonly<{
    base: AlgebraicScalar; exponent: AlgebraicScalar; argument: AlgebraicScalar;
    /** The unknown occurs in the exponent of an exponential or the argument of a logarithm. */
    solve: Readonly<{unknown: 'exponent' | 'argument'; multiplier: number; addend: number;
        isolatedValue: AlgebraicScalar; solution: AlgebraicScalar}>;
    model: LogModelEquation;
}>;
