import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'displacement-components-compute', generalLabels: [Ability.ProcedureExecution],
    compatibility: [requireTargetLabels('displacement-components-compute', [Area.VectorComponents, Area.Subtraction, Ability.ProcedureExecution])]
};
export const DisplacementComponentsComputeViewSchema = {} as const;
export type DisplacementComponentsComputeViewConfig = ConfigFromSchema<typeof DisplacementComponentsComputeViewSchema>;
