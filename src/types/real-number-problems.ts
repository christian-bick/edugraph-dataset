import type {RationalDecimalTraceEnd, SignedRational} from './problems.ts';

type DecimalInterval = Readonly<{lower: string; upper: string; digit: number}>;

type NestedDecimalInterval = Readonly<{lower: number; upper: number; denominator: number; places: number}>;

/** Adjacent rational endpoints bracket the diagonal of the unit square at each decimal scale. */
export type NestedIntervalCompletenessProblem = Readonly<{
    kind: 'real-nested-intervals';
    sideLength: 1;
    radicand: 2;
    intervals: readonly NestedDecimalInterval[];
}>;

export type RealNumberCharacterizationProblem =
    | NestedIntervalCompletenessProblem
    | Readonly<{kind: 'nonperiodic-decimal'; displayedDigits: string; firstRunLength: number}>
    | Readonly<{kind: 'root-rationality'; radicand: 2; representation: 'radical' | 'equation' | 'diagonal'}>
    | (Readonly<{kind: 'real-decimal-intervals'; value: string; intervals: readonly DecimalInterval[]}> & (
        | Readonly<{representation: 'radical'}>
        | Readonly<{representation: 'fraction'; division: Readonly<{
            remainders: readonly number[];
            end: RationalDecimalTraceEnd;
        }>}>
    ));

export type NumericalExponentIdentityProblem = Readonly<{
    kind: 'numerical-exponent-identity';
    operation: 'product' | 'quotient' | 'power';
    base: number;
    first: number;
    second: number;
    combined: number;
    numerator: number;
    denominator: number;
}>;

export type ElementaryRadicalProblem =
    | Readonly<{kind: 'perfect-power-root'; index: 2 | 3; radicand: number; value: number}>
    | Readonly<{kind: 'power-equation'; index: 2 | 3; numerator: number; denominator: number}>;

export type RationalPowerRewriteBase =
    | Readonly<{kind: 'number'; value: number}>
    | Readonly<{kind: 'variable'; symbol: 'x' | 't' | 'u'; domain: 'nonnegative' | 'positive' | 'negative'}>;

/** Both views project the same reduced power. A compound rewrite preserves its original domain. */
export type RealRationalPowerProblem = Readonly<{
    base: RationalPowerRewriteBase;
    exponent: Readonly<SignedRational>;
    rewrite:
    | Readonly<{
        kind: 'combine-rational-powers';
        radicalIndex: number;
        combined: Readonly<SignedRational>;
    }>
    | Readonly<{kind: 'rational-power-to-radical'}>;
}>;

/** Symbols denote arbitrary operands satisfying the stated class and hypothesis. */
export type RealNumberOperationProofProblem =
    | Readonly<{
        kind: 'rational-closure';
        operation: 'sum' | 'product';
        numerators: readonly [string, string];
        denominators: readonly [string, string];
    }>
    | Readonly<{
        kind: 'mixed-rationality';
        rational: string;
        irrational: string;
        result: string;
    } & (
        | {operation: 'sum'; rationalDomain: 'rational'}
        | {operation: 'product'; rationalDomain: 'nonzero-rational'}
    )>;

export type RationalSquareRootBounds = Readonly<{
    radicand: number;
    bounds: readonly {lower: number; upper: number; places: number}[];
}>;

export type BoundedIrrationalExpression = Readonly<{root: RationalSquareRootBounds; addend: number}>;

export type IrrationalRationalBoundsProblem =
    | Readonly<{kind: 'irrational-comparison'; left: BoundedIrrationalExpression; right: BoundedIrrationalExpression; order: '<' | '>'}>
    | Readonly<{
        kind: 'irrational-location';
        root: RationalSquareRootBounds;
        tickValues: readonly number[];
        zoom: Readonly<{tenthsIndex: number; tickValues: readonly number[]; hundredthsIndex: number}>;
    }>
    | Readonly<{kind: 'irrational-expression'; root: RationalSquareRootBounds; addend: number; lower: number; upper: number}>;
