import type {SignedRational} from './problems.ts';

/** Nonnegative coefficient times the square root of a positive square-free integer. */
export type QuadraticRadical = Readonly<{coefficient: SignedRational; radicand: number}>;

/** Together with the leading coefficient, these are the exact linear factors over C. */
export type QuadraticRoots =
    | Readonly<{kind: 'double-real'; value: SignedRational; multiplicity: 2}>
    | Readonly<{kind: 'real-pair' | 'nonreal-pair'; center: SignedRational; offset: QuadraticRadical; multiplicity: 1;
        /** The two simplified rational values in increasing order exactly when both roots are rational. */
        rationalValues: readonly [SignedRational, SignedRational] | null}>;

/** Symbolic equalities in a field, together with the complex square-root existence witness. */
export type GeneralQuadraticCertificate = Readonly<{
    field: 'complex';
    coefficients: readonly ['a', 'b', 'c'] | readonly ['A', 'B', 'C'] | readonly ['p', 'q', 'r'];
    leadingNonzero: true;
    squareRootSymbol: 'w' | 's';
    /** After multiplication by 4a and addition of b², (2ax+b)² equals the discriminant. */
    equivalences: readonly ['standard-zero', 'scaled-terms', 'completed-square', 'square-root-branches', 'isolated-roots'];
    multiplicities: Readonly<{zeroDiscriminant: 2; nonzeroDiscriminant: 1}>;
}>;

export type QuadraticEquationProblem = Readonly<{
    symbol: 'x' | 't' | 'u';
    general: GeneralQuadraticCertificate;
    /** A real-coefficient specialization of exactly the same general quadratic. */
    a: number;
    b: number;
    c: number;
    discriminant: number;
    /** The function is a(x−h)²+k; its zero equation is (x−h)²=q. */
    square: Readonly<{h: SignedRational; k: SignedRational; q: SignedRational;
        normalizedLinear: SignedRational; normalizedConstant: SignedRational; addedSquare: SignedRational}>;
    roots: QuadraticRoots;
    givenForm: 'expanded' | 'bare-square' | 'scaled-square' | 'grouped-products';
    /** A specified equality between two forms of the associated real-valued function. */
    functionIdentity?: Readonly<{domain: 'real'; left: 'expanded'; right: 'linear-product' | 'vertex-form'}>;
    realSolutionSet?: Readonly<{domain: 'real'; distinctCount: 0 | 1 | 2}>;
}>;
