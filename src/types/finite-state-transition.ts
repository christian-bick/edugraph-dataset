import type {AlgebraicScalar} from './problems.ts';
import type {ExactMatrix} from './square-matrix-problems.ts';

export type FiniteStateTransitionModel =
    | Readonly<{family: 'communicating'; resolution: number; outward: number; inward: number}>
    | Readonly<{family: 'absorbing'; toFirst: number; toLast: number}>
    | Readonly<{family: 'swap'}>;

type TransitionBase = Readonly<{model: FiniteStateTransitionModel; transition: ExactMatrix}>;

export type MatrixPowerPrediction = TransitionBase & Readonly<{
    kind: 'matrix-power-prediction';
    initial: readonly AlgebraicScalar[];
    steps: number;
    powers: readonly ExactMatrix[];
    distribution: readonly AlgebraicScalar[];
    focus: number;
}>;

export type LimitingMatrixInterpretation = TransitionBase & Readonly<{
    kind: 'limiting-matrix-interpretation';
    limit: ExactMatrix;
    focus: readonly [start: number, end: number];
}>;

export type InvariantDistributionInterpretation = TransitionBase & Readonly<{
    kind: 'invariant-distribution-interpretation';
    stationary: readonly AlgebraicScalar[];
    evenPower: ExactMatrix;
}>;

export type FiniteStateTransitionProblem =
    MatrixPowerPrediction | LimitingMatrixInterpretation | InvariantDistributionInterpretation;
