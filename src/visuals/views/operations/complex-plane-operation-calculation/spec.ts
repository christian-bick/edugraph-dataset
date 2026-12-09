import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {viewId: 'complex-plane-operation-calculation', generalLabels: [Ability.ProcedureExecution],
    compatibility: [requireTargetLabels('complex-plane-operation-calculation', [Area.ComplexPlane, Area.ComplexArithmeticGeometry, Scope.ComplexNumbers, Ability.ProcedureExecution])]};
export const ComplexPlaneOperationCalculationViewSchema = {} as const;
export type ComplexPlaneOperationCalculationViewConfig = ConfigFromSchema<typeof ComplexPlaneOperationCalculationViewSchema>;
