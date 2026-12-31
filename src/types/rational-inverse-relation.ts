import type {SignedRational} from './problems.ts';

/** A reversible operation by one supplied nonzero operand and its exact result. */
export type RationalInverseRelationProblem = Readonly<{
    kind: 'rational-inverse-relation';
    operation: 'addition' | 'multiplication';
    input: SignedRational;
    operand: SignedRational;
    result: SignedRational;
}>;
