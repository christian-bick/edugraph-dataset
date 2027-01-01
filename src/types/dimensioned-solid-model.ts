import type {PolyhedralNetProblem, SignedRational} from './problems.ts';

export type DimensionedSolidKind = PolyhedralNetProblem['solidKind'];
export type DimensionedSolid = PolyhedralNetProblem['solid'];

type BaseAndRise = Readonly<{
    baseFaceIds: readonly [lower: string, upper: string];
    elevation: Readonly<{kind: 'parallel-base'; rise: SignedRational}>;
}> | Readonly<{
    baseFaceIds: readonly [base: string];
    elevation: Readonly<{kind: 'apex'; vertexId: string; rise: SignedRational}>;
}>;

/**
 * Exact source geometry with horizontal bases. The lower base starts at A = (0, 0, 0),
 * and A–B lies along positive x. Pyramid apexes lie above A or the rectangular base center.
 */
export type DimensionedSolidModelProblem = Readonly<{
    kind: 'dimensioned-solid-model';
    solidKind: DimensionedSolidKind;
    unit: 'centimeters';
    solid: DimensionedSolid;
}> & BaseAndRise;
