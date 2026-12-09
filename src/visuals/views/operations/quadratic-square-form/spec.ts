import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'quadratic-square-form',
    generalLabels: [Ability.ProcedureExecution],
    compatibility: [requireTargetLabels('quadratic-square-form', [Area.CompletingSquare, Area.ConstraintTransformationLogic])]
};
export const QuadraticSquareFormViewSchema = {} as const;
export type QuadraticSquareFormViewConfig = ConfigFromSchema<typeof QuadraticSquareFormViewSchema>;
