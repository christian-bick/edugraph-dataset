import type {PlaneCoordinatePair as Pair} from './geometry-problems.ts';

export type CoordinateFigureProofProblem =
    | Readonly<{
          kind: 'rectangle';
          vertices: readonly [Pair, Pair, Pair, Pair];
          sideVectors: readonly [Pair, Pair];
          diagonals: readonly [Pair, Pair];
          diagonalSquares: Pair;
          isRectangle: boolean;
      }>
    | Readonly<{
          kind: 'circle';
          center: Pair;
          radius: number;
          point: Pair;
          displacement: Pair;
          distanceSquared: number;
          radiusSquared: number;
          onCircle: boolean;
      }>
    | Readonly<{
          kind: 'parallelogram';
          origin: Pair;
          sideSymbols: readonly [string, string, string, string];
          /** The common doubled midpoint is 2·origin plus both side vectors. */
          doubleMidpointOrigin: Pair;
      }>;

/** Every direction pair supports the general slope theorem and a separate application to concrete lines. */
export type CoordinateLineProblem = Readonly<{
    kind: 'coordinate-line-relations';
    relation: 'parallel' | 'perpendicular';
    criterion: 'zero-determinant' | 'zero-dot-product';
    reference: readonly [Pair, Pair];
    direction: Pair;
    through: Pair;
    requiredDirection: Pair;
    /** ax + by = c; coefficients apply equally to horizontal and vertical lines. */
    equation: readonly [a: number, b: number, c: number];
    candidatePoint: Pair;
    candidateDirection: Pair;
    candidateTest: number;
    candidateFits: boolean;
}>;
