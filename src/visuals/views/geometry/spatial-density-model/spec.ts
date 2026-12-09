import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'spatial-density-model',
    generalLabels: [Ability.ProcedureExecution, Ability.ResultInterpretation],
    compatibility: [requireTargetLabels('spatial-density-extrapolation', [
        Area.UnitDimensionality, Area.ProportionalScaling, Ability.ProcedureExecution, Ability.ResultInterpretation
    ])]
};
export const SpatialDensityModelViewSchema = {} as const;
export type SpatialDensityModelViewConfig = ConfigFromSchema<typeof SpatialDensityModelViewSchema>;
