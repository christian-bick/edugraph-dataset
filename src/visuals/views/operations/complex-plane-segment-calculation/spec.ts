import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {viewId: 'complex-plane-segment-calculation', generalLabels: [Ability.ProcedureExecution],
    compatibility: [requireTargetLabels('complex-plane-segment-calculation', [Area.ComplexPlane, Scope.ComplexNumbers, Ability.ProcedureExecution])]};
export const ComplexPlaneSegmentCalculationViewSchema = {} as const;
export type ComplexPlaneSegmentCalculationViewConfig = ConfigFromSchema<typeof ComplexPlaneSegmentCalculationViewSchema>;
