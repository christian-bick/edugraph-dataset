import type {PolynomialCoefficients} from './polynomial-operation-problems.ts';
import type {AlgebraicScalar} from './problems.ts';

export type NonlinearQuantity = Readonly<{symbol: string; name: string; unit: string}>;
export type NonlinearInputDomain = Readonly<{kind: 'real' | 'integer'; minimum: number; maximum: number}>;
export type QuadraticQuantityContext =
    | Readonly<{kind: 'garden-plots'; plots: number; extraLength: number}>
    | Readonly<{kind: 'seating-sections'; sections: number; extraSeats: number}>;
export type RationalQuantityContext =
    | Readonly<{kind: 'shared-fee'; base: number; shared: number}>
    | Readonly<{kind: 'station-budget'; base: number; shared: number; fewerTasks: number}>;
export type NonlinearQuantityContext = QuadraticQuantityContext | RationalQuantityContext;
export type NonlinearGraphPoint = Readonly<{x: number; y: AlgebraicScalar}>;
export type NonlinearRuleStep = Readonly<{
    operation: 'add' | 'subtract' | 'multiply' | 'divide'; left: AlgebraicScalar; right: AlgebraicScalar; result: AlgebraicScalar;
}>;
export type NonlinearRuleFraction = Readonly<{numerator: PolynomialCoefficients; denominator: PolynomialCoefficients}>;
export type NonlinearRelationEvidence = null
    | Readonly<{kind: 'contextual-law'; independent: string; dependent: string; input: number; fromContext: AlgebraicScalar; fromRule: AlgebraicScalar}>
    | Readonly<{kind: 'two-variable-locus'; horizontal: string; vertical: string; point: NonlinearGraphPoint; left: AlgebraicScalar; right: AlgebraicScalar}>;
export type QuadraticRationalContextProblem = Readonly<{
    kind: 'quadratic-rational-context';
    family: 'quadratic' | 'rational';
    input: NonlinearQuantity; output: NonlinearQuantity;
    domain: NonlinearInputDomain; context: NonlinearQuantityContext;
    /** The unreduced law records exclusions even when a shared factor cancels. */
    rule: Readonly<{original: NonlinearRuleFraction; reduced: NonlinearRuleFraction; excludedInputs: readonly number[]}>;
    example: Readonly<{input: number; output: AlgebraicScalar; steps: readonly NonlinearRuleStep[]}>;
    relationEvidence: NonlinearRelationEvidence;
    /** Every admissible integer input is enumerated. The exact continuous parabola is
     * the Bézier arc from the first point to the last with the supplied control point. */
    graph: Readonly<{points: readonly [NonlinearGraphPoint, ...NonlinearGraphPoint[]]; control: NonlinearGraphPoint | null}>;
}>;
