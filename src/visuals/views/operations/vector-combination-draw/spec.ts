import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'vector-combination-draw',
    generalLabels: [Ability.VisualArticulation],
    compatibility: [requireTargetLabels('vector-combination-draw', [Area.GeometricVectorCombination, Ability.VisualArticulation])]
};
export const VectorCombinationDrawViewSchema = {} as const;
export type VectorCombinationDrawViewConfig = ConfigFromSchema<typeof VectorCombinationDrawViewSchema>;
