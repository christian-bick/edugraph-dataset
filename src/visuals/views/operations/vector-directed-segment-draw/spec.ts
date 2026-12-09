import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'vector-directed-segment-draw', generalLabels: [Ability.VisualArticulation],
    compatibility: [requireTargetLabels('vector-directed-segment-draw', [Area.Vector, Ability.VisualArticulation])]
};
export const VectorDirectedSegmentDrawViewSchema = {} as const;
export type VectorDirectedSegmentDrawViewConfig = ConfigFromSchema<typeof VectorDirectedSegmentDrawViewSchema>;
