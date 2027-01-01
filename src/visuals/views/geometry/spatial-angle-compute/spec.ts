import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const claims = [Scope.ThreeDimensional, Ability.ProcedureExecution];
export const spec: ViewSpec = {viewId: 'spatial-angle-compute', generalLabels: claims,
    compatibility: [requireTargetLabels('included-spatial-angle-calculation', [Area.AngleCalculation, ...claims])]};
export const SpatialAngleComputeViewSchema = {} as const;
export type SpatialAngleComputeViewConfig = ConfigFromSchema<typeof SpatialAngleComputeViewSchema>;
