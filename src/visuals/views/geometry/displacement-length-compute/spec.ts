import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const claims = [Scope.ThreeDimensional, Ability.ProcedureExecution];
export const spec: ViewSpec = {viewId: 'displacement-length-compute', generalLabels: claims,
    compatibility: [requireTargetLabels('spatial-displacement-distance', [Area.CoordinateDistance, Area.VectorComponents, Area.VectorMagnitude, Area.DotProduct, ...claims])]};
export const DisplacementLengthComputeViewSchema = {} as const;
export type DisplacementLengthComputeViewConfig = ConfigFromSchema<typeof DisplacementLengthComputeViewSchema>;
