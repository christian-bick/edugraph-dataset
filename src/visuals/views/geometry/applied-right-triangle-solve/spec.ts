import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'applied-right-triangle-solve',
    generalLabels: [Ability.TextualReception, Ability.ProcedureExecution],
    compatibility: [requireTargetLabels('applied-right-triangle-solve', [Area.RightTriangle, Area.PythagoreanTheorem, Ability.TextualReception, Ability.ProcedureExecution])]
};
export const AppliedRightTriangleSolveViewSchema = {} as const;
export type AppliedRightTriangleSolveViewConfig = ConfigFromSchema<typeof AppliedRightTriangleSolveViewSchema>;
