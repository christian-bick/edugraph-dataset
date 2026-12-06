export type RealNumberCharacterizationProblem =
    | Readonly<{kind: 'nonperiodic-decimal'; displayedDigits: string; firstRunLength: number}>
    | Readonly<{kind: 'root-rationality'; radicand: 2; representation: 'radical' | 'equation' | 'diagonal'}>
    | Readonly<{
        kind: 'real-decimal-intervals';
        representation: 'radical' | 'fraction';
        value: string;
        intervals: readonly {lower: string; upper: string; digit: number}[];
    }>;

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

export type RationalSquareRootBounds = Readonly<{
    radicand: number;
    bounds: readonly {lower: number; upper: number; places: number}[];
}>;

export type BoundedIrrationalExpression = Readonly<{root: RationalSquareRootBounds; addend: number}>;

export type IrrationalRationalBoundsProblem =
    | Readonly<{kind: 'irrational-comparison'; left: BoundedIrrationalExpression; right: BoundedIrrationalExpression; order: '<' | '>'}>
    | Readonly<{kind: 'irrational-location'; root: RationalSquareRootBounds; tickValues: readonly number[]}>
    | Readonly<{kind: 'irrational-expression'; root: RationalSquareRootBounds; addend: number; lower: number; upper: number}>;
