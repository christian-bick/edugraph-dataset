import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'applied-vector-model-solve', generalLabels: [Ability.Formalization, Ability.ProcedureExecution],
    compatibility: [requireTargetLabels('applied-vector-model-solve', [Area.Vector, Area.AlgebraicModeling, Ability.Formalization, Ability.ProcedureExecution])]
};
export const AppliedVectorModelSolveViewSchema = {} as const;
export type AppliedVectorModelSolveViewConfig = ConfigFromSchema<typeof AppliedVectorModelSolveViewSchema>;
