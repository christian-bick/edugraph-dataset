import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'vector-polar-resultant-compute',
    generalLabels: [Ability.ProcedureExecution],
    compatibility: [requireTargetLabels('vector-polar-resultant-compute', [Area.GeometricVectorCombination, Ability.ProcedureExecution, Area.VectorMagnitude, Area.VectorDirection])]
};
export const VectorPolarResultantComputeViewSchema = {} as const;
export type VectorPolarResultantComputeViewConfig = ConfigFromSchema<typeof VectorPolarResultantComputeViewSchema>;
