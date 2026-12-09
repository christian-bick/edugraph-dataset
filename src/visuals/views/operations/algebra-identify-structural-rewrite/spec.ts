import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'algebra-identify-structural-rewrite',
    generalLabels: [Scope.SymbolicAlgebraicRepresentation, Ability.ProcedureIdentification],
    compatibility: [requireTargetLabels('identify-algebraic-structure-for-rewrite', [
        Area.AlgebraicExpression, Area.AlgebraicEquivalence, Ability.ProcedureIdentification
    ])]
};

export const AlgebraIdentifyStructuralRewriteViewSchema = {} as const;
export type AlgebraIdentifyStructuralRewriteViewConfig = ConfigFromSchema<typeof AlgebraIdentifyStructuralRewriteViewSchema>;
