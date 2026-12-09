import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'affine-inequality-solve',
    generalLabels: [Ability.ProcedureExecution],
    compatibility: [requireTargetLabels('affine-inequality-solve', [
        Area.InequalitySolving, Ability.ProcedureExecution
    ])]
};
export const AffineInequalitySolveViewSchema = {} as const;
export type AffineInequalitySolveViewConfig = ConfigFromSchema<typeof AffineInequalitySolveViewSchema>;
